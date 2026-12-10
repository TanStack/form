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

export type TanStackFieldApi<
  TFieldValue,
  TFieldError,
  TForm,
  TFieldComponents extends Record<string, FunctionComponent<any>>,
> = FieldApi<TFieldValue, TFieldError, TForm> &
  FieldComponentsMatchingType<TFieldComponents, TFieldValue>

/**
 * Subscribe to `form.atom` (full form state). The selector receives the full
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
    fieldApi: TanStackFieldApi<
      TFieldValue,
      ToFieldError<NoInfer<TFieldValidators>, TInheritedFieldError>,
      FormApi<TFormData, TFormError, TSubmitMeta>,
      TFieldComponents
    >,
  ) => CrossVersionPreactNode
}

export type PreactFormFieldComponent<
  in out TFormData,
  in out TFormError extends ScopedErrorTypes,
  in out TFieldComponents extends Record<string, FunctionComponent<any>>,
  TSubmitMeta = undefined,
> = {
  <
    TFieldName extends DeepKeys<TFormData>,
    const TFieldValidators extends FieldValidators<
      TFormData,
      DeepValue<TFormData, TFieldName>,
      TFormData,
      NoInfer<TSubmitMeta>
    >,
  >(
    props: PreactFormFieldProps<
      TFormData,
      TFieldName,
      DeepValue<TFormData, TFieldName>,
      TFieldValidators,
      ExtractSubfieldError<TFormError>,
      TFormData,
      TFormError,
      TFieldComponents,
      TSubmitMeta
    >,
  ): CrossVersionPreactNode
}

export type PreactFormArrayFieldComponent<
  in out TFormData,
  in out TFormError extends ScopedErrorTypes,
  in out TFieldComponents extends Record<string, FunctionComponent<any>>,
  TSubmitMeta = undefined,
> = {
  <
    TFieldName extends DeepKeysWhereValueIncludes<TFormData, Array<any>>,
    const TFieldValidators extends FieldValidators<
      TFormData,
      DeepValue<TFormData, TFieldName>,
      TFormData,
      NoInfer<TSubmitMeta>
    >,
  >(
    props: PreactFormFieldProps<
      TFormData,
      TFieldName,
      DeepValue<TFormData, TFieldName>,
      TFieldValidators,
      ExtractSubfieldError<TFormError>,
      TFormData,
      TFormError,
      TFieldComponents,
      TSubmitMeta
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
  in out TFormData,
  in out TGroupValue,
  in out TInheritedFieldError,
  in out TFormError extends ScopedErrorTypes,
  in out TFieldComponents extends Record<string, FunctionComponent<any>>,
  TSubmitMeta = undefined,
> {
  <
    TFieldName extends DeepKeys<TGroupValue>,
    const TFieldValidators extends FieldValidators<
      TGroupValue,
      DeepValue<TGroupValue, TFieldName>,
      TFormData,
      NoInfer<TSubmitMeta>
    >,
  >(
    props: PreactFormFieldProps<
      TGroupValue,
      TFieldName,
      DeepValue<TGroupValue, TFieldName>,
      TFieldValidators,
      TInheritedFieldError,
      TFormData,
      TFormError,
      TFieldComponents,
      TSubmitMeta
    >,
  ): CrossVersionPreactNode
}

export type PreactFormGroupArrayFieldComponent<
  in out TFormData,
  in out TGroupValue,
  in out TInheritedFieldError,
  in out TFormError extends ScopedErrorTypes,
  in out TFieldComponents extends Record<string, FunctionComponent<any>>,
  TSubmitMeta = undefined,
> = {
  <
    TFieldName extends DeepKeysWhereValueIncludes<TGroupValue, Array<any>>,
    const TFieldValidators extends FieldValidators<
      TGroupValue,
      DeepValue<TGroupValue, TFieldName>,
      TFormData,
      NoInfer<TSubmitMeta>
    >,
  >(
    props: PreactFormFieldProps<
      TGroupValue,
      TFieldName,
      DeepValue<TGroupValue, TFieldName>,
      TFieldValidators,
      TInheritedFieldError,
      TFormData,
      TFormError,
      TFieldComponents,
      TSubmitMeta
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
    FormDataOf<TForm>,
    TGroupValue,
    | ExtractSubfieldError<TGroupError>
    | ExtractSubfieldError<FormErrorTypesOf<TForm>>,
    FormErrorTypesOf<TForm>,
    TFieldComponents,
    SubmitMetaOf<TForm>
  >
  ArrayField: PreactFormGroupArrayFieldComponent<
    FormDataOf<TForm>,
    TGroupValue,
    | ExtractSubfieldError<TGroupError>
    | ExtractSubfieldError<FormErrorTypesOf<TForm>>,
    FormErrorTypesOf<TForm>,
    TFieldComponents,
    SubmitMetaOf<TForm>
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
  in out TFormData,
  in out TFormError extends ScopedErrorTypes,
  in out TFieldComponents extends Record<string, FunctionComponent<any>>,
  TSubmitMeta = undefined,
> {
  <
    TGroupName extends DeepKeys<TFormData>,
    TGroupValue extends DeepValue<TFormData, TGroupName>,
    const TGroupValidators extends FormGroupValidators<
      TGroupValue,
      NoInfer<TSubmitMeta>
    >,
    TSubmitReturn = void,
  >(
    props: PreactFormGroupProps<
      TFormData,
      TGroupName,
      TGroupValue,
      TGroupValidators,
      TFormError,
      TFieldComponents,
      TSubmitReturn,
      TSubmitMeta
    >,
  ): CrossVersionPreactNode
}

export interface PreactTanStackFormComponents<
  in out TFormData,
  in out TFormError extends ScopedErrorTypes,
  in out TFieldComponents extends Record<string, FunctionComponent<any>>,
  TSubmitMeta = undefined,
> {
  /**
   * TODO docs
   */
  Field: PreactFormFieldComponent<
    TFormData,
    TFormError,
    TFieldComponents,
    TSubmitMeta
  >

  ArrayField: PreactFormArrayFieldComponent<
    TFormData,
    TFormError,
    TFieldComponents,
    TSubmitMeta
  >

  Subscribe: PreactFormSubscribeComponent<TFormData, TFormError>

  FormGroup: PreactFormGroupComponent<
    TFormData,
    TFormError,
    TFieldComponents,
    TSubmitMeta
  >
}
