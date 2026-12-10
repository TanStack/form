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
  _TFieldName,
  TFieldValue,
  TFieldError,
  TFormData,
  TFormError extends ScopedErrorTypes,
  TFieldComponents extends Record<string, Component>,
  TSubmitMeta = undefined,
> = FieldApi<
  TFieldValue,
  TFieldError,
  FormApi<TFormData, TFormError, TSubmitMeta>
> &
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
    TFieldName,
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
  in out TFormData,
  in out TFormError extends ScopedErrorTypes,
  in out TFieldComponents extends Record<string, Component>,
  TSubmitMeta = undefined,
> = new <
  TFieldName extends DeepKeys<TFormData>,
  const TFieldValidators extends FieldValidators<
    TFormData,
    TFieldName,
    DeepValue<TFormData, TFieldName>,
    TFormData,
    NoInfer<TSubmitMeta>
  >,
>(
  props: VueFormFieldProps<
    TFormData,
    TFieldName,
    DeepValue<TFormData, TFieldName>,
    TFieldValidators,
    ExtractSubfieldError<TFormError>,
    TFormData,
    TFormError,
    TFieldComponents,
    TSubmitMeta
  > &
    PublicProps,
) => VueComponentInstance<
  VueFormFieldProps<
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
  {
    default: {
      field: TanStackFieldApi<
        TFieldName,
        DeepValue<TFormData, TFieldName>,
        ToFieldError<
          NoInfer<TFieldValidators>,
          ExtractSubfieldError<TFormError>
        >,
        TFormData,
        TFormError,
        TFieldComponents,
        TSubmitMeta
      >
    }
  }
>

export type VueFormArrayFieldComponent<
  in out TFormData,
  in out TFormError extends ScopedErrorTypes,
  in out TFieldComponents extends Record<string, Component>,
  TSubmitMeta = undefined,
> = new <
  TFieldName extends DeepKeysWhereValueIncludes<TFormData, Array<any>>,
  const TFieldValidators extends FieldValidators<
    TFormData,
    TFieldName,
    DeepValue<TFormData, TFieldName>,
    TFormData,
    NoInfer<TSubmitMeta>
  >,
>(
  props: VueFormFieldProps<
    TFormData,
    TFieldName,
    DeepValue<TFormData, TFieldName>,
    TFieldValidators,
    ExtractSubfieldError<TFormError>,
    TFormData,
    TFormError,
    TFieldComponents,
    TSubmitMeta
  > &
    PublicProps,
) => VueComponentInstance<
  VueFormFieldProps<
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
  {
    default: {
      field: TanStackFieldApi<
        TFieldName,
        DeepValue<TFormData, TFieldName>,
        ToFieldError<
          NoInfer<TFieldValidators>,
          ExtractSubfieldError<TFormError>
        >,
        TFormData,
        TFormError,
        TFieldComponents,
        TSubmitMeta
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
  in out TFormData,
  in out TGroupValue,
  in out TInheritedFieldError,
  in out TFormError extends ScopedErrorTypes,
  in out TFieldComponents extends Record<string, Component>,
  TSubmitMeta = undefined,
> = new <
  TFieldName extends DeepKeys<TGroupValue>,
  const TFieldValidators extends FieldValidators<
    TGroupValue,
    TFieldName,
    DeepValue<TGroupValue, TFieldName>,
    TFormData,
    NoInfer<TSubmitMeta>
  >,
>(
  props: VueFormFieldProps<
    TGroupValue,
    TFieldName,
    DeepValue<TGroupValue, TFieldName>,
    TFieldValidators,
    TInheritedFieldError,
    TFormData,
    TFormError,
    TFieldComponents,
    TSubmitMeta
  > &
    PublicProps,
) => VueComponentInstance<
  VueFormFieldProps<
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
  {
    default: {
      field: TanStackFieldApi<
        TFieldName,
        DeepValue<TGroupValue, TFieldName>,
        ToFieldError<NoInfer<TFieldValidators>, TInheritedFieldError>,
        TFormData,
        TFormError,
        TFieldComponents,
        TSubmitMeta
      >
    }
  }
>

export type VueFormGroupArrayFieldComponent<
  in out TFormData,
  in out TGroupValue,
  in out TInheritedFieldError,
  in out TFormError extends ScopedErrorTypes,
  in out TFieldComponents extends Record<string, Component>,
  TSubmitMeta = undefined,
> = new <
  TFieldName extends DeepKeysWhereValueIncludes<TGroupValue, Array<any>>,
  const TFieldValidators extends FieldValidators<
    TGroupValue,
    TFieldName,
    DeepValue<TGroupValue, TFieldName>,
    TFormData,
    NoInfer<TSubmitMeta>
  >,
>(
  props: VueFormFieldProps<
    TGroupValue,
    TFieldName,
    DeepValue<TGroupValue, TFieldName>,
    TFieldValidators,
    TInheritedFieldError,
    TFormData,
    TFormError,
    TFieldComponents,
    TSubmitMeta
  > &
    PublicProps,
) => VueComponentInstance<
  VueFormFieldProps<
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
  {
    default: {
      field: TanStackFieldApi<
        TFieldName,
        DeepValue<TGroupValue, TFieldName>,
        ToFieldError<NoInfer<TFieldValidators>, TInheritedFieldError>,
        TFormData,
        TFormError,
        TFieldComponents,
        TSubmitMeta
      >
    }
  }
>

export interface VueFormGroupApi<
  in out TFormData,
  in out _TGroupName,
  in out TGroupValue,
  in out TGroupError extends ScopedErrorTypes,
  in out TFormError extends ScopedErrorTypes,
  in out TFieldComponents extends Record<string, Component>,
  TSubmitMeta = undefined,
> extends FormGroupApi<
  TGroupValue,
  TGroupError,
  FormApi<TFormData, TFormError, TSubmitMeta>
> {
  Field: VueFormGroupFieldComponent<
    TFormData,
    TGroupValue,
    ExtractSubfieldError<TGroupError> | ExtractSubfieldError<TFormError>,
    TFormError,
    TFieldComponents,
    TSubmitMeta
  >
  ArrayField: VueFormGroupArrayFieldComponent<
    TFormData,
    TGroupValue,
    ExtractSubfieldError<TGroupError> | ExtractSubfieldError<TFormError>,
    TFormError,
    TFieldComponents,
    TSubmitMeta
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
  in out TFormData,
  in out TFormError extends ScopedErrorTypes,
  in out TFieldComponents extends Record<string, Component>,
  TSubmitMeta = undefined,
> = new <
  TGroupName extends DeepKeys<TFormData>,
  TGroupValue extends DeepValue<TFormData, TGroupName>,
  const TGroupValidators extends FormGroupValidators<
    TGroupValue,
    NoInfer<TSubmitMeta>
  >,
  TSubmitReturn = void,
>(
  props: VueFormGroupProps<
    TFormData,
    TGroupName,
    TGroupValue,
    TGroupValidators,
    TFormError,
    TFieldComponents,
    TSubmitReturn,
    TSubmitMeta
  > &
    PublicProps,
) => VueComponentInstance<
  VueFormGroupProps<
    TFormData,
    TGroupName,
    TGroupValue,
    TGroupValidators,
    TFormError,
    TFieldComponents,
    TSubmitReturn,
    TSubmitMeta
  >,
  {
    default: {
      group: VueFormGroupApi<
        TFormData,
        TGroupName,
        TGroupValue,
        ToFormGroupErrorTypes<
          NoInfer<TGroupValidators>,
          NoInfer<TSubmitReturn>
        >,
        TFormError,
        TFieldComponents,
        TSubmitMeta
      >
    }
  }
>

export interface VueTanStackFormComponents<
  in out TFormData,
  in out TFormError extends ScopedErrorTypes,
  in out TFieldComponents extends Record<string, Component> = Record<
    never,
    never
  >,
  TSubmitMeta = undefined,
> {
  Field: VueFormFieldComponent<
    TFormData,
    TFormError,
    TFieldComponents,
    TSubmitMeta
  >
  ArrayField: VueFormArrayFieldComponent<
    TFormData,
    TFormError,
    TFieldComponents,
    TSubmitMeta
  >
  Subscribe: VueFormSubscribeComponent<TFormData, TFormError>
  FormGroup: VueFormGroupComponent<
    TFormData,
    TFormError,
    TFieldComponents,
    TSubmitMeta
  >
}
