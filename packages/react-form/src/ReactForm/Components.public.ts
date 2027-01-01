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
  ComponentNamespace,
  ReactComponentTree,
} from '../AppForm/componentMap.public'
import type {
  BoundFieldProps,
  FieldComponentMetadataOf,
  GenericFieldComponentMetadata,
} from '../AppForm/helpers/fieldComponent.lib'
import type { FieldComponentSpecialization } from '../AppForm/helpers/fieldComponent.public'

// Match each props branch against the whole field before omitting the injected prop.
type MatchingProps<
  TProps,
  TKey extends PropertyKey,
  TField,
> = TProps extends unknown
  ? TKey extends keyof TProps
    ? [TField] extends [NonNullable<TProps[TKey]>]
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
  TField extends FieldApi<any, any, any>,
  TComponent extends (props: never) => ReactNode = ComponentAt<
    TBinding,
    TField['value']
  >,
  TProps = Parameters<TComponent>[0],
> = TBinding['key'] extends keyof TProps
  ? BoundComponent<
      MatchingProps<TProps, TBinding['key'], TField>,
      ReturnType<TComponent>
    >
  : // Base props leave out the field. Check the original input with it added
    // back, then keep the signature so JSX can infer the remaining generics.
    TBinding['binding'] extends FieldComponentSpecialization<
        unknown,
        (props: TProps & Record<TBinding['key'], TField>) => ReactNode
      >
    ? TComponent
    : never

type BoundPreparedComponent<
  TProps,
  TMetadata extends { key: PropertyKey },
  TField extends FieldApi<any, any, any>,
> = TMetadata extends GenericBinding
  ? [TField['value']] extends [TMetadata['binding']['value']]
    ? BoundComponentAt<TMetadata, TField>
    : never
  : BoundComponent<MatchingProps<TProps, TMetadata['key'], TField>>

type BoundFieldComponent<TComponent, TField extends FieldApi<any, any, any>> =
  TComponent extends FunctionComponent<infer TProps>
    ? FieldComponentMetadataOf<TProps> extends infer TMetadata extends {
        key: PropertyKey
      }
      ? BoundPreparedComponent<TProps, TMetadata, TField>
      : TComponent
    : never

type BoundFieldComponents<
  out TFieldComponents extends ReactComponentTree,
  in out TField extends FieldApi<any, any, any>,
> = {
  // Keep index signatures intact when the component names are unknown.
  [K in keyof TFieldComponents]: string extends K
    ? TFieldComponents[K]
    : TFieldComponents[K] extends ComponentNamespace<infer TTree>
      ? FilteredFieldComponents<TTree, TField>
      : BoundFieldComponent<TFieldComponents[K], TField>
}

type AvailableFieldComponents<T> = {
  [K in keyof T as [T[K]] extends [never] ? never : Exclude<K, symbol>]: T[K]
}

type FilteredFieldComponents<
  TFieldComponents extends ReactComponentTree,
  TField extends FieldApi<any, any, any>,
> = AvailableFieldComponents<BoundFieldComponents<TFieldComponents, TField>>

declare const registeredFieldsSymbol: unique symbol

interface ReactFieldApi<
  in out TFieldValue,
  in out TFieldError,
  in out TForm,
  out TFieldComponents extends ReactComponentTree,
> extends FieldApi<TFieldValue, TFieldError, TForm> {
  // Binding can erase the only difference between controls, such as the
  // field value type. Keep their registrations for form assignability.
  readonly [registeredFieldsSymbol]?: TFieldComponents
}

export type InferredFieldApi<
  TFieldValue,
  TFieldError,
  TForm,
  TFieldComponents extends ReactComponentTree,
> = ReactFieldApi<TFieldValue, TFieldError, TForm, TFieldComponents> &
  FilteredFieldComponents<
    TFieldComponents,
    FieldApi<TFieldValue, TFieldError, TForm>
  >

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
  TFieldComponents extends ReactComponentTree,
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
  TFieldComponents extends ReactComponentTree,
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
  TFieldComponents extends ReactComponentTree,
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
  TFieldComponents extends ReactComponentTree,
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
  TFieldComponents extends ReactComponentTree,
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
  TFieldComponents extends ReactComponentTree,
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
  TFieldComponents extends ReactComponentTree,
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
  TFieldComponents extends ReactComponentTree,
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
  TFieldComponents extends ReactComponentTree,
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
  TFieldComponents extends ReactComponentTree,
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
