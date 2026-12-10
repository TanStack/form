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
import type { Accessor, Component, JSX } from 'solid-js'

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
  TFieldComponents extends Record<string, Component<any>>,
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
  TFieldComponents extends Record<string, Component<any>>,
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
  TFieldComponents extends Record<string, Component<any>>,
  TSubmitMeta = undefined,
> = Accessor<
  FieldApi<
    TFieldValue,
    TFieldError,
    FormApi<TFormData, TFormError, TSubmitMeta>
  >
> &
  FieldComponentsMatchingType<TFieldComponents, TFieldValue>

interface SolidSubscribeProps<TSourceData, TSelected> {
  selector: (state: TSourceData) => TSelected
  when?: (selected: NoInfer<TSelected>) => boolean
  children: ((state: Accessor<NoInfer<TSelected>>) => JSX.Element) | JSX.Element
}

export type SolidFormSubscribeProps<
  TFormData,
  TFormError extends ScopedErrorTypes,
  TSelected,
> = SolidSubscribeProps<FormState<TFormData, TFormError>, TSelected>

export type SolidFormSubscribeComponent<
  TFormData,
  TFormError extends ScopedErrorTypes,
> = <const TSelected>(
  props: SolidFormSubscribeProps<TFormData, TFormError, TSelected>,
) => JSX.Element

export interface SolidFormFieldProps<
  TFieldData,
  TFieldName,
  TFieldValue,
  TFieldValidators extends FieldValidators<
    TFieldData,
    TFieldName,
    TFieldValue,
    TFormData,
    NoInfer<TSubmitMeta>
  >,
  TInheritedFieldError,
  TFormData,
  TFormError extends ScopedErrorTypes,
  TFieldComponents extends Record<string, Component<any>>,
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
      TFieldName,
      TFieldValue,
      ToFieldError<NoInfer<TFieldValidators>, TInheritedFieldError>,
      TFormData,
      TFormError,
      TFieldComponents,
      TSubmitMeta
    >,
  ) => JSX.Element
}

export interface SolidFormArrayFieldProps<
  TFormData,
  TFieldName,
  TFieldValue,
  TFieldValidators extends FieldValidators<
    TFormData,
    TFieldName,
    TFieldValue,
    TFormData,
    NoInfer<TSubmitMeta>
  >,
  TFormError extends ScopedErrorTypes,
  TSubmitMeta = undefined,
> extends SolidFormFieldProps<
  TFormData,
  TFieldName,
  TFieldValue,
  TFieldValidators,
  ExtractSubfieldError<TFormError>,
  TFormData,
  TFormError,
  Record<never, never>,
  TSubmitMeta
> {}

export interface SolidFormFieldComponent<
  TFormData,
  TFormError extends ScopedErrorTypes,
  TFieldComponents extends Record<string, Component<any>>,
  TSubmitMeta = undefined,
> {
  <
    TFieldName extends DeepKeys<TFormData>,
    const TFieldValidators extends FieldValidators<
      TFormData,
      TFieldName,
      DeepValue<TFormData, TFieldName>,
      TFormData,
      NoInfer<TSubmitMeta>
    >,
  >(
    props: SolidFormFieldProps<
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
  ): JSX.Element
}

export interface SolidFormArrayFieldComponent<
  TFormData,
  TFormError extends ScopedErrorTypes,
  TFieldComponents extends Record<string, Component<any>>,
  TSubmitMeta = undefined,
> {
  <
    TFieldName extends DeepKeysWhereValueIncludes<TFormData, Array<any>>,
    const TFieldValidators extends FieldValidators<
      TFormData,
      TFieldName,
      DeepValue<TFormData, TFieldName>,
      TFormData,
      NoInfer<TSubmitMeta>
    >,
  >(
    props: SolidFormFieldProps<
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
  ): JSX.Element
}

export type SolidFormGroupSubscribeProps<
  TGroupValue,
  TGroupErrorTypes extends ScopedErrorTypes,
  TSelected,
> = SolidSubscribeProps<
  FormGroupState<TGroupValue, TGroupErrorTypes>,
  TSelected
>

export type SolidFormGroupSubscribeComponent<
  TGroupValue,
  TGroupErrorTypes extends ScopedErrorTypes,
> = <const TSelected>(
  props: SolidFormGroupSubscribeProps<TGroupValue, TGroupErrorTypes, TSelected>,
) => JSX.Element

export interface SolidFormGroupFieldComponent<
  TFormData,
  TGroupValue,
  TInheritedFieldError,
  TFormError extends ScopedErrorTypes,
  TFieldComponents extends Record<string, Component<any>>,
  TSubmitMeta = undefined,
> {
  <
    TFieldName extends DeepKeys<TGroupValue>,
    const TFieldValidators extends FieldValidators<
      TGroupValue,
      TFieldName,
      DeepValue<TGroupValue, TFieldName>,
      TFormData,
      NoInfer<TSubmitMeta>
    >,
  >(
    props: SolidFormFieldProps<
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
  ): JSX.Element
}

export interface SolidFormGroupArrayFieldComponent<
  TFormData,
  TGroupValue,
  TInheritedFieldError,
  TFormError extends ScopedErrorTypes,
  TFieldComponents extends Record<string, Component<any>>,
  TSubmitMeta = undefined,
> {
  <
    TFieldName extends DeepKeysWhereValueIncludes<TGroupValue, Array<any>>,
    const TFieldValidators extends FieldValidators<
      TGroupValue,
      TFieldName,
      DeepValue<TGroupValue, TFieldName>,
      TFormData,
      NoInfer<TSubmitMeta>
    >,
  >(
    props: SolidFormFieldProps<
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
  ): JSX.Element
}

export interface SolidFormGroupApi<
  TFormData,
  _TGroupName,
  TGroupValue,
  TGroupError extends ScopedErrorTypes,
  TFormError extends ScopedErrorTypes,
  TFieldComponents extends Record<string, Component<any>>,
  TSubmitMeta = undefined,
> extends FormGroupApi<
  TGroupValue,
  TGroupError,
  FormApi<TFormData, TFormError, TSubmitMeta>
> {
  Field: SolidFormGroupFieldComponent<
    TFormData,
    TGroupValue,
    ExtractSubfieldError<TGroupError> | ExtractSubfieldError<TFormError>,
    TFormError,
    TFieldComponents,
    TSubmitMeta
  >
  ArrayField: SolidFormGroupArrayFieldComponent<
    TFormData,
    TGroupValue,
    ExtractSubfieldError<TGroupError> | ExtractSubfieldError<TFormError>,
    TFormError,
    TFieldComponents,
    TSubmitMeta
  >
  Subscribe: SolidFormGroupSubscribeComponent<TGroupValue, TGroupError>
}

export type SolidFormGroupAccessor<
  TFormData,
  TGroupName,
  TGroupValue,
  TGroupErrorTypes extends ScopedErrorTypes,
  TFormErrorTypes extends ScopedErrorTypes,
  TFieldComponents extends Record<string, Component<any>>,
  TSubmitMeta = undefined,
> = Accessor<
  SolidFormGroupApi<
    TFormData,
    TGroupName,
    TGroupValue,
    TGroupErrorTypes,
    TFormErrorTypes,
    TFieldComponents,
    TSubmitMeta
  >
> &
  Pick<
    SolidFormGroupApi<
      TFormData,
      TGroupName,
      TGroupValue,
      TGroupErrorTypes,
      TFormErrorTypes,
      TFieldComponents,
      TSubmitMeta
    >,
    'Field' | 'ArrayField' | 'Subscribe'
  >

export interface SolidFormGroupProps<
  TFormData,
  TGroupName,
  TGroupValue,
  TGroupValidators extends FormGroupValidators<
    TGroupValue,
    NoInfer<TSubmitMeta>
  >,
  TFormError extends ScopedErrorTypes,
  TFieldComponents extends Record<string, Component<any>>,
  TSubmitReturn = void,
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
    groupApi: SolidFormGroupAccessor<
      TFormData,
      TGroupName,
      TGroupValue,
      ToFormGroupErrorTypes<NoInfer<TGroupValidators>, NoInfer<TSubmitReturn>>,
      TFormError,
      TFieldComponents,
      TSubmitMeta
    >,
  ) => JSX.Element
}

export interface SolidFormGroupComponent<
  TFormData,
  TFormErrorTypes extends ScopedErrorTypes,
  TFieldComponents extends Record<string, Component<any>>,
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
    props: SolidFormGroupProps<
      TFormData,
      TGroupName,
      TGroupValue,
      TGroupValidators,
      TFormErrorTypes,
      TFieldComponents,
      TSubmitReturn,
      TSubmitMeta
    >,
  ): JSX.Element
}

export interface SolidTanStackFormComponents<
  TFormData,
  TFormErrorTypes extends ScopedErrorTypes,
  TFieldComponents extends Record<string, Component<any>> = Record<
    never,
    never
  >,
  TSubmitMeta = undefined,
> {
  Field: SolidFormFieldComponent<
    TFormData,
    TFormErrorTypes,
    TFieldComponents,
    TSubmitMeta
  >
  ArrayField: SolidFormArrayFieldComponent<
    TFormData,
    TFormErrorTypes,
    TFieldComponents,
    TSubmitMeta
  >
  Subscribe: SolidFormSubscribeComponent<TFormData, TFormErrorTypes>
  FormGroup: SolidFormGroupComponent<
    TFormData,
    TFormErrorTypes,
    TFieldComponents,
    TSubmitMeta
  >
}
