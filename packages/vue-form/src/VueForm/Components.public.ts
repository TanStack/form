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
import type { Component, PublicProps } from 'vue'
import type { VueComponentInstance } from '../vueTypes.lib'

declare const fieldComponentsType: unique symbol

type ExactFieldBrand<out TValue> = {
  readonly __tanstackFieldExactType: TValue
}

type AcceptsFieldBrand<out TAcceptedValue> = {
  readonly __tanstackFieldAcceptsType: TAcceptedValue
}

type CompatibleFieldKey<TKey, TComponent, TTargetValue> =
  TComponent extends ExactFieldBrand<infer TExact>
    ? [TExact] extends [TTargetValue]
      ? [TTargetValue] extends [TExact]
        ? TKey
        : never
      : never
    : TComponent extends AcceptsFieldBrand<infer TLoose>
      ? [TTargetValue] extends [TLoose]
        ? TKey
        : never
      : TKey

type FilteredFieldComponents<
  TFieldComponents extends Record<string, Component>,
  TTargetValue,
> = {
  [
    K in keyof TFieldComponents as CompatibleFieldKey<
      K,
      TFieldComponents[K],
      TTargetValue
    >
  ]: TFieldComponents[K]
}

type FieldComponentsMatchingType<
  TFieldComponents extends Record<string, Component>,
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
  TFieldComponents extends Record<string, Component>,
> = FieldApi<TFieldValue, TFieldError, TForm> &
  FieldComponentsMatchingType<TFieldComponents, TFieldValue>

interface VueSubscribeProps<in out TSourceData, in out TSelected> {
  selector: (state: TSourceData) => TSelected
  when?: (selected: NoInfer<TSelected>) => boolean
}

export type VueFormSubscribeProps<
  TFormData,
  TFormError extends ScopedErrorTypes,
  TSelected,
> = VueSubscribeProps<FormState<TFormData, TFormError>, TSelected>

export type VueFormSubscribeComponent<
  in out TFormData,
  in out TFormError extends ScopedErrorTypes,
> = new <const TSelected>(
  props: VueFormSubscribeProps<TFormData, TFormError, TSelected> & PublicProps,
) => VueComponentInstance<
  VueFormSubscribeProps<TFormData, TFormError, TSelected>,
  { default: NoInfer<TSelected> }
>

export interface VueFormFieldProps<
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
  in out TFieldComponents extends Record<string, Component>,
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
  readonly [fieldComponentsType]?: TFieldComponents
}

export type VueFormFieldComponent<
  in out TForm,
  in out TFieldComponents extends Record<string, Component>,
> = new <
  TFieldName extends DeepKeys<FormDataOf<TForm>>,
  const TFieldValidators extends FieldValidators<
    FormDataOf<TForm>,
    DeepValue<FormDataOf<TForm>, TFieldName>,
    FormDataOf<TForm>,
    NoInfer<SubmitMetaOf<TForm>>
  >,
>(
  props: VueFormFieldProps<
    FormDataOf<TForm>,
    TFieldName,
    DeepValue<FormDataOf<TForm>, TFieldName>,
    TFieldValidators,
    ExtractSubfieldError<FormErrorTypesOf<TForm>>,
    FormDataOf<TForm>,
    FormErrorTypesOf<TForm>,
    TFieldComponents,
    SubmitMetaOf<TForm>
  > &
    PublicProps,
) => VueComponentInstance<
  VueFormFieldProps<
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
  {
    default: {
      field: TanStackFieldApi<
        DeepValue<FormDataOf<TForm>, TFieldName>,
        ToFieldError<
          NoInfer<TFieldValidators>,
          ExtractSubfieldError<FormErrorTypesOf<TForm>>
        >,
        FormApi<
          FormDataOf<TForm>,
          FormErrorTypesOf<TForm>,
          SubmitMetaOf<TForm>
        >,
        TFieldComponents
      >
    }
  }
>

export type VueFormArrayFieldComponent<
  in out TForm,
  in out TFieldComponents extends Record<string, Component>,
> = new <
  TFieldName extends DeepKeysWhereValueIncludes<FormDataOf<TForm>, Array<any>>,
  const TFieldValidators extends FieldValidators<
    FormDataOf<TForm>,
    DeepValue<FormDataOf<TForm>, TFieldName>,
    FormDataOf<TForm>,
    NoInfer<SubmitMetaOf<TForm>>
  >,
>(
  props: VueFormFieldProps<
    FormDataOf<TForm>,
    TFieldName,
    DeepValue<FormDataOf<TForm>, TFieldName>,
    TFieldValidators,
    ExtractSubfieldError<FormErrorTypesOf<TForm>>,
    FormDataOf<TForm>,
    FormErrorTypesOf<TForm>,
    TFieldComponents,
    SubmitMetaOf<TForm>
  > &
    PublicProps,
) => VueComponentInstance<
  VueFormFieldProps<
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
  {
    default: {
      field: TanStackFieldApi<
        DeepValue<FormDataOf<TForm>, TFieldName>,
        ToFieldError<
          NoInfer<TFieldValidators>,
          ExtractSubfieldError<FormErrorTypesOf<TForm>>
        >,
        FormApi<
          FormDataOf<TForm>,
          FormErrorTypesOf<TForm>,
          SubmitMetaOf<TForm>
        >,
        TFieldComponents
      >
    }
  }
>

export type VueFormGroupSubscribeProps<
  TGroupValue,
  TGroupError extends ScopedErrorTypes,
  TSelected,
> = VueSubscribeProps<FormGroupState<TGroupValue, TGroupError>, TSelected>

export type VueFormGroupSubscribeComponent<
  in out TGroupValue,
  in out TGroupError extends ScopedErrorTypes,
> = new <const TSelected>(
  props: VueFormGroupSubscribeProps<TGroupValue, TGroupError, TSelected> &
    PublicProps,
) => VueComponentInstance<
  VueFormGroupSubscribeProps<TGroupValue, TGroupError, TSelected>,
  { default: NoInfer<TSelected> }
>

export type VueFormGroupFieldComponent<
  in out TGroupValue,
  in out TInheritedFieldError,
  in out TForm,
  in out TFieldComponents extends Record<string, Component>,
> = new <
  TFieldName extends DeepKeys<TGroupValue>,
  const TFieldValidators extends FieldValidators<
    TGroupValue,
    DeepValue<TGroupValue, TFieldName>,
    FormDataOf<TForm>,
    NoInfer<SubmitMetaOf<TForm>>
  >,
>(
  props: VueFormFieldProps<
    TGroupValue,
    TFieldName,
    DeepValue<TGroupValue, TFieldName>,
    TFieldValidators,
    TInheritedFieldError,
    FormDataOf<TForm>,
    FormErrorTypesOf<TForm>,
    TFieldComponents,
    SubmitMetaOf<TForm>
  > &
    PublicProps,
) => VueComponentInstance<
  VueFormFieldProps<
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
  {
    default: {
      field: TanStackFieldApi<
        DeepValue<TGroupValue, TFieldName>,
        ToFieldError<NoInfer<TFieldValidators>, TInheritedFieldError>,
        FormApi<
          FormDataOf<TForm>,
          FormErrorTypesOf<TForm>,
          SubmitMetaOf<TForm>
        >,
        TFieldComponents
      >
    }
  }
>

export type VueFormGroupArrayFieldComponent<
  in out TGroupValue,
  in out TInheritedFieldError,
  in out TForm,
  in out TFieldComponents extends Record<string, Component>,
> = new <
  TFieldName extends DeepKeysWhereValueIncludes<TGroupValue, Array<any>>,
  const TFieldValidators extends FieldValidators<
    TGroupValue,
    DeepValue<TGroupValue, TFieldName>,
    FormDataOf<TForm>,
    NoInfer<SubmitMetaOf<TForm>>
  >,
>(
  props: VueFormFieldProps<
    TGroupValue,
    TFieldName,
    DeepValue<TGroupValue, TFieldName>,
    TFieldValidators,
    TInheritedFieldError,
    FormDataOf<TForm>,
    FormErrorTypesOf<TForm>,
    TFieldComponents,
    SubmitMetaOf<TForm>
  > &
    PublicProps,
) => VueComponentInstance<
  VueFormFieldProps<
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
  {
    default: {
      field: TanStackFieldApi<
        DeepValue<TGroupValue, TFieldName>,
        ToFieldError<NoInfer<TFieldValidators>, TInheritedFieldError>,
        FormApi<
          FormDataOf<TForm>,
          FormErrorTypesOf<TForm>,
          SubmitMetaOf<TForm>
        >,
        TFieldComponents
      >
    }
  }
>

export interface VueFormGroupApi<
  in out TGroupValue,
  in out TGroupError extends ScopedErrorTypes,
  in out TForm,
  in out TFieldComponents extends Record<string, Component>,
> extends FormGroupApi<TGroupValue, TGroupError, TForm> {
  Field: VueFormGroupFieldComponent<
    TGroupValue,
    | ExtractSubfieldError<TGroupError>
    | ExtractSubfieldError<FormErrorTypesOf<TForm>>,
    TForm,
    TFieldComponents
  >
  ArrayField: VueFormGroupArrayFieldComponent<
    TGroupValue,
    | ExtractSubfieldError<TGroupError>
    | ExtractSubfieldError<FormErrorTypesOf<TForm>>,
    TForm,
    TFieldComponents
  >
  Subscribe: VueFormGroupSubscribeComponent<TGroupValue, TGroupError>
}

export interface VueFormGroupProps<
  in out TFormData,
  in out TGroupName,
  in out TGroupValue,
  in out TGroupValidators extends FormGroupValidators<
    TGroupValue,
    NoInfer<TSubmitMeta>
  >,
  in out TFormError extends ScopedErrorTypes,
  in out TFieldComponents extends Record<string, Component>,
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
  readonly [fieldComponentsType]?: TFieldComponents
}

export type VueFormGroupComponent<
  in out TForm,
  in out TFieldComponents extends Record<string, Component>,
> = new <
  TGroupName extends DeepKeys<FormDataOf<TForm>>,
  TGroupValue extends DeepValue<FormDataOf<TForm>, TGroupName>,
  const TGroupValidators extends FormGroupValidators<
    TGroupValue,
    NoInfer<SubmitMetaOf<TForm>>
  >,
  TSubmitReturn = void,
>(
  props: VueFormGroupProps<
    FormDataOf<TForm>,
    TGroupName,
    TGroupValue,
    TGroupValidators,
    FormErrorTypesOf<TForm>,
    TFieldComponents,
    TSubmitReturn,
    SubmitMetaOf<TForm>
  > &
    PublicProps,
) => VueComponentInstance<
  VueFormGroupProps<
    FormDataOf<TForm>,
    TGroupName,
    TGroupValue,
    TGroupValidators,
    FormErrorTypesOf<TForm>,
    TFieldComponents,
    TSubmitReturn,
    SubmitMetaOf<TForm>
  >,
  {
    default: {
      group: VueFormGroupApi<
        TGroupValue,
        ToFormGroupErrorTypes<
          NoInfer<TGroupValidators>,
          NoInfer<TSubmitReturn>
        >,
        FormApi<
          FormDataOf<TForm>,
          FormErrorTypesOf<TForm>,
          SubmitMetaOf<TForm>
        >,
        TFieldComponents
      >
    }
  }
>

export interface VueTanStackFormComponents<
  in out TForm,
  in out TFieldComponents extends Record<string, Component> = Record<
    never,
    never
  >,
> {
  Field: VueFormFieldComponent<TForm, TFieldComponents>
  ArrayField: VueFormArrayFieldComponent<TForm, TFieldComponents>
  Subscribe: VueFormSubscribeComponent<
    FormDataOf<TForm>,
    FormErrorTypesOf<TForm>
  >
  FormGroup: VueFormGroupComponent<TForm, TFieldComponents>
}
