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
import type {
  FunctionComponent,
  LazyExoticComponent,
  MemoExoticComponent,
  ReactNode,
} from 'react'
import type {
  FieldComponentNamespace,
  ReactComponentTree,
} from '../AppForm/componentMap.public'
import type {
  BoundFieldProps,
  FieldComponentMetadataOf,
  GenericFieldComponentMetadata,
} from '../AppForm/helpers/fieldComponent.lib'
import type { FieldComponentSpecialization } from '../AppForm/helpers/fieldComponent.public'

type CompatibleFieldKey<TKey, TBrand, TTargetValue> =
  unknown extends TTargetValue
    ? TKey
    : [TBrand] extends [{ mode: 'strict'; value: infer TExact }]
      ? [TExact] extends [TTargetValue]
        ? [TTargetValue] extends [TExact]
          ? TKey
          : never
        : never
      : [TBrand] extends [{ mode: 'loose'; value: infer TLoose }]
        ? [TTargetValue] extends [TLoose]
          ? TKey
          : never
        : TKey

type FieldBrandOf<TComponent> =
  unknown extends FieldComponentMetadataOf<TComponent>
    ? TComponent extends
        LazyExoticComponent<infer TInner> | MemoExoticComponent<infer TInner>
      ? FieldBrandOf<TInner>
      : TComponent extends FunctionComponent<infer TProps>
        ? FieldComponentMetadataOf<TProps>
        : unknown
    : FieldComponentMetadataOf<TComponent>

type BoundFieldComponent<TComponent> =
  TComponent extends FunctionComponent<infer TProps>
    ? FieldComponentMetadataOf<TProps> extends {
        key: infer TKey extends PropertyKey
      }
      ? (props: BoundFieldProps<TProps, TKey>) => ReactNode
      : TComponent
    : never

type GenericBinding = GenericFieldComponentMetadata<
  FieldComponentSpecialization<unknown>,
  string
>

type ComponentAt<
  TBinding extends GenericBinding,
  TValue,
> = (TBinding['binding'] & { readonly value: TValue })['component']

type KeyForFieldProp<TKey, TField, TFieldProp> = TField extends TFieldProp
  ? TKey
  : never

// Base props leave out the field. Check the original component with it added back.
type KeyForBaseProps<TKey, TBinding extends GenericBinding, TField, TProps> =
  TBinding['binding'] extends FieldComponentSpecialization<
    unknown,
    (props: TProps & Record<TBinding['key'], TField>) => ReactNode
  >
    ? TKey
    : never

type GenericFieldComponentKey<
  TKey,
  TBinding extends GenericBinding,
  TField extends FieldApi<any, any, any>,
  TValue = TField['value'],
  TProps = Parameters<ComponentAt<TBinding, TValue>>[0],
> = [TValue] extends [TBinding['binding']['value']]
  ? TBinding['key'] extends keyof TProps
    ? KeyForFieldProp<TKey, TField, TProps[TBinding['key']]>
    : KeyForBaseProps<TKey, TBinding, TField, TProps>
  : never

type FieldComponentKey<
  TKey,
  TBrand,
  TField extends FieldApi<any, any, any>,
> = TBrand extends GenericBinding
  ? GenericFieldComponentKey<TKey, TBrand, TField>
  : CompatibleFieldKey<TKey, TBrand, TField['value']>

type BoundComponentAt<
  TBinding extends GenericBinding,
  TValue,
  TComponent extends (props: never) => ReactNode = ComponentAt<
    TBinding,
    TValue
  >,
  TProps = Parameters<TComponent>[0],
> = TBinding['key'] extends keyof TProps
  ? (props: BoundFieldProps<TProps, TBinding['key']>) => ReturnType<TComponent>
  : // Base props without field were used, so probably multi-generics. Keep the signature
    TComponent

type FilteredFieldComponents<
  in out TFieldComponents extends ReactComponentTree,
  in out TField extends FieldApi<any, any, any>,
> = {
  [
    K in keyof TFieldComponents as TFieldComponents[K] extends FunctionComponent<any>
      ? FieldComponentKey<K, FieldBrandOf<TFieldComponents[K]>, TField>
      : K
  ]: TFieldComponents[K] extends FieldComponentNamespace<infer TTree>
    ? FieldComponentsMatchingType<TTree, TField>
    : FieldBrandOf<TFieldComponents[K]> extends infer TBrand extends
          GenericBinding
      ? BoundComponentAt<TBrand, TField['value']>
      : BoundFieldComponent<TFieldComponents[K]>
}

type FieldComponentsMatchingType<
  TFieldComponents extends ReactComponentTree,
  TField extends FieldApi<any, any, any>,
> = string extends keyof TFieldComponents
  ? TFieldComponents
  : FilteredFieldComponents<TFieldComponents, TField>

export type TanStackFieldApi<
  TFieldValue,
  TFieldError,
  TForm,
  TFieldComponents extends ReactComponentTree,
> = FieldApi<TFieldValue, TFieldError, TForm> &
  FieldComponentsMatchingType<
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
  in out TFieldComponents extends ReactComponentTree,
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
    fieldApi: TanStackFieldApi<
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
  in out TFieldComponents extends ReactComponentTree,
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
  in out TFieldComponents extends ReactComponentTree,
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
  in out TFieldComponents extends ReactComponentTree,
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
  in out TFieldComponents extends ReactComponentTree,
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
  in out TFieldComponents extends ReactComponentTree,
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
  in out TFieldComponents extends ReactComponentTree,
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
  in out TFieldComponents extends ReactComponentTree,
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
  in out TFieldComponents extends ReactComponentTree,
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
  in out TFieldComponents extends ReactComponentTree,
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
