import type {
  FormDataOf,
  FormErrorTypesOf,
  SubmitMetaOf,
} from '@tanstack/form-core/internals'
import type {
  DeepKeys,
  DeepKeysWhereValueIncludes,
  DeepValue,
  ExtractSubfieldError,
  FieldApi,
  FieldApiOptions,
  FieldValidators,
  FormApi,
  FormField,
  FormGroupApi,
  FormGroupOptions,
  FormGroupState,
  FormGroupValidators,
  FormState,
  ScopedErrorTypes,
  ToFieldError,
  ToFormGroupErrorTypes,
} from '@tanstack/form-core'
import type { FunctionComponent, ReactNode } from 'react'
import type {
  BoundFieldProps,
  FieldComponentTree,
  GenericFieldComponentMetadata,
  RegisterComponent,
  Registration,
} from '../AppForm/helpers/fieldComponent.lib'
import type { FieldComponentSpecialization } from '../AppForm/helpers/fieldComponent.public'

// The field must accept every write, and the component must read the whole value.
type MatchingProps<TContract, TValue> = TContract extends {
  read: infer TRead
  write: TValue
  props: infer TProps
}
  ? [TValue] extends [TRead]
    ? TProps
    : never
  : never

type SpecializedProps<
  TProps,
  TKey extends PropertyKey,
  TValue,
> = TProps extends unknown
  ? TKey extends keyof TProps
    ? [FormField<TValue>] extends [NonNullable<TProps[TKey]>]
      ? BoundFieldProps<TProps, TKey>
      : never
    : never
  : never

type BoundComponent<TProps, TResult = ReactNode> = [TProps] extends [never]
  ? never
  : (props: TProps) => TResult

type GenericBinding = GenericFieldComponentMetadata<
  FieldComponentSpecialization<unknown>,
  string
>

type ComponentAt<
  TBinding extends GenericBinding,
  TValue,
> = (TBinding['binding'] & { readonly value: TValue })['component']

type BoundComponentAt<
  TBinding extends GenericBinding,
  TValue,
  TComponent extends (props: never) => ReactNode = ComponentAt<
    TBinding,
    TValue
  >,
  TProps = Parameters<TComponent>[0],
> = TBinding['key'] extends keyof TProps
  ? BoundComponent<
      SpecializedProps<TProps, TBinding['key'], TValue>,
      ReturnType<TComponent>
    >
  : // Base props leave out the field. Check the original input with it added
    // back, then keep the signature so JSX can infer the remaining generics.
    TBinding['binding'] extends FieldComponentSpecialization<
        unknown,
        (
          props: TProps & Record<TBinding['key'], FormField<TValue>>,
        ) => ReactNode
      >
    ? TComponent
    : never

type BoundFieldComponent<T, TValue> =
  T extends Registration<infer TKind, infer TContract>
    ? TKind extends 'prepared'
      ? BoundComponent<MatchingProps<TContract, TValue>>
      : TKind extends 'direct'
        ? TContract
        : TContract extends GenericBinding
          ? [TValue] extends [TContract['binding']['value']]
            ? BoundComponentAt<TContract, TValue>
            : never
          : never
    : // Public field types also accept raw component trees.
      T extends FunctionComponent<any>
      ? BoundFieldComponent<RegisterComponent<T>, TValue>
      : FilteredFieldComponents<T, TValue>

type FilteredFieldComponents<TFieldComponents, in out TValue> = {
  [
    K in keyof TFieldComponents as K extends symbol
      ? never
      : string extends K
        ? K
        : [BoundFieldComponent<TFieldComponents[K], TValue>] extends [never]
          ? never
          : K
  ]: string extends K
    ? TFieldComponents[K]
    : BoundFieldComponent<TFieldComponents[K], TValue>
}

declare const registeredFieldsSymbol: unique symbol

interface ReactFieldApi<
  in out TFieldValue,
  in out TFieldError,
  in out TForm,
  out TFieldComponents extends FieldComponentTree,
> extends FieldApi<TFieldValue, TFieldError, TForm> {
  // Binding can erase the only difference between controls, such as the
  // field value type. Keep their registrations for form assignability.
  readonly [registeredFieldsSymbol]?: TFieldComponents
}

export type InferredFieldApi<
  TFieldValue,
  TFieldError,
  TForm,
  TFieldComponents extends FieldComponentTree,
> = ReactFieldApi<TFieldValue, TFieldError, TForm, TFieldComponents> &
  FilteredFieldComponents<TFieldComponents, TFieldValue>

/**
 * Subscribe to `form.store` (full form state). The selector receives the full
 * {@link FormState}.
 */
interface ReactSubscribeProps<in out TSourceData, in out TSelected> {
  selector: (state: TSourceData) => TSelected
  when?: (selected: NoInfer<TSelected>) => boolean
  children: ((state: NoInfer<TSelected>) => ReactNode) | ReactNode
}

export type ReactFormSubscribeProps<
  TFormData,
  TFormError extends ScopedErrorTypes,
  TSelected,
> = ReactSubscribeProps<FormState<TFormData, TFormError>, TSelected>

export type ReactFormSubscribeComponent<
  in out TFormData,
  in out TFormError extends ScopedErrorTypes,
> = <const TSelected>(
  props: ReactFormSubscribeProps<TFormData, TFormError, TSelected>,
) => ReactNode

export interface ReactFormFieldProps<
  in out TFieldData,
  in out TFieldName,
  in out TFieldValue,
  in out TFieldValidators extends FieldValidators<
    TFieldData,
    TFieldValue,
    TFormData,
    NoInfer<TSubmitMeta>
  >,
  in out TInheritedFieldError,
  in out TFormData,
  in out TFormError extends ScopedErrorTypes,
  TFieldComponents extends FieldComponentTree,
  TSubmitMeta = undefined,
> extends FieldApiOptions<
  TFieldData,
  TFieldName,
  TFieldValue,
  TFieldValidators,
  TInheritedFieldError,
  TFormData,
  TFormError,
  NoInfer<TSubmitMeta>
> {
  children: (
    fieldApi: InferredFieldApi<
      TFieldValue,
      NoInfer<ToFieldError<TFieldValidators, TInheritedFieldError>>,
      FormApi<TFormData, TFormError, TSubmitMeta>,
      TFieldComponents
    >,
  ) => ReactNode
}

export interface ReactFormArrayFieldProps<
  in out TFieldData,
  in out TFieldName,
  in out TFieldValue,
  in out TFieldValidators extends FieldValidators<
    TFieldData,
    TFieldValue,
    TFormData,
    NoInfer<TSubmitMeta>
  >,
  in out TInheritedFieldError,
  in out TFormData,
  in out TFormError extends ScopedErrorTypes,
  TFieldComponents extends FieldComponentTree,
  TSubmitMeta = undefined,
> extends ReactFormFieldProps<
  TFieldData,
  TFieldName,
  TFieldValue,
  TFieldValidators,
  TInheritedFieldError,
  TFormData,
  TFormError,
  TFieldComponents,
  TSubmitMeta
> {
  /**
   * Whether `ArrayField` also re-renders when the array field's meta changes.
   *
   * - Set to `true` when the render callback reads `field.meta`, including
   *   validation errors and flags from subfields.
   * - This option does not subscribe to every change in individual item values.
   *
   * @default false
   */
  subscribeToMeta?: boolean
}

export type ReactFormFieldComponent<
  in out TForm,
  TFieldComponents extends FieldComponentTree,
> = {
  <
    TFieldName extends DeepKeys<FormDataOf<TForm>>,
    const TFieldValidators extends FieldValidators<
      FormDataOf<TForm>,
      DeepValue<FormDataOf<TForm>, TFieldName>,
      FormDataOf<TForm>,
      NoInfer<SubmitMetaOf<TForm>>
    >,
  >(
    props: ReactFormFieldProps<
      FormDataOf<TForm>,
      TFieldName,
      DeepValue<FormDataOf<TForm>, TFieldName>,
      TFieldValidators,
      ExtractSubfieldError<FormErrorTypesOf<TForm>>,
      FormDataOf<TForm>,
      FormErrorTypesOf<TForm>,
      TFieldComponents,
      SubmitMetaOf<TForm>
    >,
  ): ReactNode
}

export type ReactFormArrayFieldComponent<
  in out TForm,
  TFieldComponents extends FieldComponentTree,
> = {
  <
    TFieldName extends DeepKeysWhereValueIncludes<
      FormDataOf<TForm>,
      Array<any>
    >,
    const TFieldValidators extends FieldValidators<
      FormDataOf<TForm>,
      DeepValue<FormDataOf<TForm>, TFieldName>,
      FormDataOf<TForm>,
      NoInfer<SubmitMetaOf<TForm>>
    >,
  >(
    props: ReactFormArrayFieldProps<
      FormDataOf<TForm>,
      TFieldName,
      DeepValue<FormDataOf<TForm>, TFieldName>,
      TFieldValidators,
      ExtractSubfieldError<FormErrorTypesOf<TForm>>,
      FormDataOf<TForm>,
      FormErrorTypesOf<TForm>,
      TFieldComponents,
      SubmitMetaOf<TForm>
    >,
  ): ReactNode
}

export type ReactFormGroupSubscribeProps<
  TGroupValue,
  TGroupError extends ScopedErrorTypes,
  TSelected,
> = ReactSubscribeProps<FormGroupState<TGroupValue, TGroupError>, TSelected>

export type ReactFormGroupSubscribeComponent<
  in out TGroupValue,
  in out TGroupError extends ScopedErrorTypes,
> = <const TSelected>(
  props: ReactFormGroupSubscribeProps<TGroupValue, TGroupError, TSelected>,
) => ReactNode

export interface ReactFormGroupFieldComponent<
  in out TGroupValue,
  in out TInheritedFieldError,
  in out TForm,
  TFieldComponents extends FieldComponentTree,
> {
  <
    TFieldName extends DeepKeys<TGroupValue>,
    const TFieldValidators extends FieldValidators<
      TGroupValue,
      DeepValue<TGroupValue, TFieldName>,
      FormDataOf<TForm>,
      NoInfer<SubmitMetaOf<TForm>>
    >,
  >(
    props: ReactFormFieldProps<
      TGroupValue,
      TFieldName,
      DeepValue<TGroupValue, TFieldName>,
      TFieldValidators,
      TInheritedFieldError,
      FormDataOf<TForm>,
      FormErrorTypesOf<TForm>,
      TFieldComponents,
      SubmitMetaOf<TForm>
    >,
  ): ReactNode
}

export type ReactFormGroupArrayFieldComponent<
  in out TGroupValue,
  in out TInheritedFieldError,
  in out TForm,
  TFieldComponents extends FieldComponentTree,
> = {
  <
    TFieldName extends DeepKeysWhereValueIncludes<TGroupValue, Array<any>>,
    const TFieldValidators extends FieldValidators<
      TGroupValue,
      DeepValue<TGroupValue, TFieldName>,
      FormDataOf<TForm>,
      NoInfer<SubmitMetaOf<TForm>>
    >,
  >(
    props: ReactFormArrayFieldProps<
      TGroupValue,
      TFieldName,
      DeepValue<TGroupValue, TFieldName>,
      TFieldValidators,
      TInheritedFieldError,
      FormDataOf<TForm>,
      FormErrorTypesOf<TForm>,
      TFieldComponents,
      SubmitMetaOf<TForm>
    >,
  ): ReactNode
}

export interface ReactFormGroupApi<
  in out TGroupValue,
  in out TGroupError extends ScopedErrorTypes,
  in out TForm,
  TFieldComponents extends FieldComponentTree,
> extends FormGroupApi<TGroupValue, TGroupError, TForm> {
  Field: ReactFormGroupFieldComponent<
    TGroupValue,
    | ExtractSubfieldError<TGroupError>
    | ExtractSubfieldError<FormErrorTypesOf<TForm>>,
    TForm,
    TFieldComponents
  >
  ArrayField: ReactFormGroupArrayFieldComponent<
    TGroupValue,
    | ExtractSubfieldError<TGroupError>
    | ExtractSubfieldError<FormErrorTypesOf<TForm>>,
    TForm,
    TFieldComponents
  >
  Subscribe: ReactFormGroupSubscribeComponent<TGroupValue, TGroupError>
}

export interface ReactFormGroupProps<
  in out TFormData,
  in out TGroupName,
  in out TGroupValue,
  in out TGroupValidators extends FormGroupValidators<
    TGroupValue,
    NoInfer<TSubmitMeta>
  >,
  in out TFormError extends ScopedErrorTypes,
  TFieldComponents extends FieldComponentTree,
  in out TSubmitReturn = void,
  TSubmitMeta = undefined,
> extends Omit<
  FormGroupOptions<
    TFormData,
    TGroupName,
    TGroupValue,
    TGroupValidators,
    TFormError,
    TSubmitReturn,
    TSubmitMeta
  >,
  'form'
> {
  children: (
    groupApi: ReactFormGroupApi<
      TGroupValue,
      ToFormGroupErrorTypes<NoInfer<TGroupValidators>, NoInfer<TSubmitReturn>>,
      FormApi<TFormData, TFormError, TSubmitMeta>,
      TFieldComponents
    >,
  ) => ReactNode
}

export interface ReactFormGroupComponent<
  in out TForm,
  TFieldComponents extends FieldComponentTree,
> {
  <
    TGroupName extends DeepKeys<FormDataOf<TForm>>,
    TGroupValue extends DeepValue<FormDataOf<TForm>, TGroupName>,
    const TGroupValidators extends FormGroupValidators<
      TGroupValue,
      NoInfer<SubmitMetaOf<TForm>>
    >,
    TSubmitReturn = void,
  >(
    props: ReactFormGroupProps<
      FormDataOf<TForm>,
      TGroupName,
      TGroupValue,
      TGroupValidators,
      FormErrorTypesOf<TForm>,
      TFieldComponents,
      TSubmitReturn,
      SubmitMetaOf<TForm>
    >,
  ): ReactNode
}

export interface ReactTanStackFormComponents<
  in out TForm,
  TFieldComponents extends FieldComponentTree,
> {
  /**
   * TODO docs
   */
  Field: ReactFormFieldComponent<TForm, TFieldComponents>

  ArrayField: ReactFormArrayFieldComponent<TForm, TFieldComponents>

  Subscribe: ReactFormSubscribeComponent<
    FormDataOf<TForm>,
    FormErrorTypesOf<TForm>
  >

  FormGroup: ReactFormGroupComponent<TForm, TFieldComponents>
}
