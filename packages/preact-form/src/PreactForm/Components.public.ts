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
import type { CrossVersionPreactNode } from '../preactTypes.public'
import type { FunctionComponent, MemoExoticComponent } from 'preact/compat'

type ExactFieldBrand<out TValue> = {
  readonly __tanstackFieldExactType: TValue
}

type AcceptsFieldBrand<out TAcceptedValue> = {
  readonly __tanstackFieldAcceptsType: TAcceptedValue
}

type CompatibleFieldKey<TKey, TComponent, TTargetValue> = [TComponent] extends [
  ExactFieldBrand<infer TExact>,
]
  ? [TExact] extends [TTargetValue]
    ? [TTargetValue] extends [TExact]
      ? TKey
      : never
    : never
  : [TComponent] extends [AcceptsFieldBrand<infer TLoose>]
    ? [TTargetValue] extends [TLoose]
      ? TKey
      : never
    : TKey

type UnwrapComponent<TComponent> =
  TComponent extends MemoExoticComponent<infer TInner>
    ? UnwrapComponent<TInner>
    : TComponent

type UnwrappedFieldComponents<
  in out TFieldComponents extends Record<string, FunctionComponent<any>>,
> = {
  [K in keyof TFieldComponents]: UnwrapComponent<TFieldComponents[K]>
}

type FilteredFieldComponents<
  in out TFieldComponents extends Record<string, FunctionComponent<any>>,
  in out TTargetValue,
  in out TUnwrappedFieldComponents extends {
    [K in keyof TFieldComponents]: any
  } = UnwrappedFieldComponents<TFieldComponents>,
> = {
  [
    K in keyof TFieldComponents as CompatibleFieldKey<
      K,
      TUnwrappedFieldComponents[K],
      TTargetValue
    >
  ]: TFieldComponents[K]
}

type FieldComponentsMatchingType<
  TFieldComponents extends Record<string, FunctionComponent<any>>,
  TTargetValue,
> = unknown extends TTargetValue
  ? TFieldComponents
  : string extends keyof TFieldComponents
    ? TFieldComponents
    : FilteredFieldComponents<TFieldComponents, TTargetValue>

export type InferredFieldApi<
  TFieldValue,
  TFieldError,
  TForm,
  TFieldComponents extends Record<string, FunctionComponent<any>>,
> = FieldApi<TFieldValue, TFieldError, TForm> &
  FieldComponentsMatchingType<TFieldComponents, TFieldValue>

/**
 * Subscribe to `form.store` (full form state). The selector receives the full
 * {@link FormState}.
 */
interface PreactSubscribeProps<in out TSourceData, in out TSelected> {
  selector: (state: TSourceData) => TSelected
  when?: (selected: NoInfer<TSelected>) => boolean
  children:
    | ((state: NoInfer<TSelected>) => CrossVersionPreactNode)
    | CrossVersionPreactNode
}

export type PreactFormSubscribeProps<
  TFormData,
  TFormError extends ScopedErrorTypes,
  TSelected,
> = PreactSubscribeProps<FormState<TFormData, TFormError>, TSelected>

export type PreactFormSubscribeComponent<
  in out TFormData,
  in out TFormError extends ScopedErrorTypes,
> = <const TSelected>(
  props: PreactFormSubscribeProps<TFormData, TFormError, TSelected>,
) => CrossVersionPreactNode

export interface PreactFormFieldProps<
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
  in out TFieldComponents extends Record<string, FunctionComponent<any>>,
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
      ToFieldError<NoInfer<TFieldValidators>, TInheritedFieldError>,
      FormApi<TFormData, TFormError, TSubmitMeta>,
      TFieldComponents
    >,
  ) => CrossVersionPreactNode
}

export type PreactFormFieldComponent<
  in out TForm,
  in out TFieldComponents extends Record<string, FunctionComponent<any>>,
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
    props: PreactFormFieldProps<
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
  ): CrossVersionPreactNode
}

export type PreactFormArrayFieldComponent<
  in out TForm,
  in out TFieldComponents extends Record<string, FunctionComponent<any>>,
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
    props: PreactFormFieldProps<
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
  ): CrossVersionPreactNode
}

export type PreactFormGroupSubscribeProps<
  TGroupValue,
  TFormError extends ScopedErrorTypes,
  TSelected,
> = PreactSubscribeProps<FormGroupState<TGroupValue, TFormError>, TSelected>

export type PreactFormGroupSubscribeComponent<
  in out TGroupValue,
  in out TGroupError extends ScopedErrorTypes,
> = <const TSelected>(
  props: PreactFormGroupSubscribeProps<TGroupValue, TGroupError, TSelected>,
) => CrossVersionPreactNode

export interface PreactFormGroupFieldComponent<
  in out TGroupValue,
  in out TInheritedFieldError,
  in out TForm,
  in out TFieldComponents extends Record<string, FunctionComponent<any>>,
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
    props: PreactFormFieldProps<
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
  ): CrossVersionPreactNode
}

export type PreactFormGroupArrayFieldComponent<
  in out TGroupValue,
  in out TInheritedFieldError,
  in out TForm,
  in out TFieldComponents extends Record<string, FunctionComponent<any>>,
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
    props: PreactFormFieldProps<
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
  ): CrossVersionPreactNode
}

export interface PreactFormGroupApi<
  in out TGroupValue,
  in out TGroupError extends ScopedErrorTypes,
  in out TForm,
  in out TFieldComponents extends Record<string, FunctionComponent<any>>,
> extends FormGroupApi<TGroupValue, TGroupError, TForm> {
  Field: PreactFormGroupFieldComponent<
    TGroupValue,
    | ExtractSubfieldError<TGroupError>
    | ExtractSubfieldError<FormErrorTypesOf<TForm>>,
    TForm,
    TFieldComponents
  >
  ArrayField: PreactFormGroupArrayFieldComponent<
    TGroupValue,
    | ExtractSubfieldError<TGroupError>
    | ExtractSubfieldError<FormErrorTypesOf<TForm>>,
    TForm,
    TFieldComponents
  >
  Subscribe: PreactFormGroupSubscribeComponent<TGroupValue, TGroupError>
}

export interface PreactFormGroupProps<
  in out TFormData,
  in out TGroupName,
  in out TGroupValue,
  in out TGroupValidators extends FormGroupValidators<
    TGroupValue,
    NoInfer<TSubmitMeta>
  >,
  in out TFormError extends ScopedErrorTypes,
  in out TFieldComponents extends Record<string, FunctionComponent<any>>,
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
    groupApi: PreactFormGroupApi<
      TGroupValue,
      ToFormGroupErrorTypes<NoInfer<TGroupValidators>, NoInfer<TSubmitReturn>>,
      FormApi<TFormData, TFormError, TSubmitMeta>,
      TFieldComponents
    >,
  ) => CrossVersionPreactNode
}

export interface PreactFormGroupComponent<
  in out TForm,
  in out TFieldComponents extends Record<string, FunctionComponent<any>>,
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
    props: PreactFormGroupProps<
      FormDataOf<TForm>,
      TGroupName,
      TGroupValue,
      TGroupValidators,
      FormErrorTypesOf<TForm>,
      TFieldComponents,
      TSubmitReturn,
      SubmitMetaOf<TForm>
    >,
  ): CrossVersionPreactNode
}

export interface PreactTanStackFormComponents<
  in out TForm,
  in out TFieldComponents extends Record<string, FunctionComponent<any>>,
> {
  /**
   * TODO docs
   */
  Field: PreactFormFieldComponent<TForm, TFieldComponents>

  ArrayField: PreactFormArrayFieldComponent<TForm, TFieldComponents>

  Subscribe: PreactFormSubscribeComponent<
    FormDataOf<TForm>,
    FormErrorTypesOf<TForm>
  >

  FormGroup: PreactFormGroupComponent<TForm, TFieldComponents>
}
