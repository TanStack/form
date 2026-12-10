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
  Component,
  ComponentConstructorOptions,
  Snippet,
  SvelteComponent,
} from 'svelte'
import type { SvelteFieldComponentsType } from './fieldComponentsType.lib'

export type WithoutFunction<T> = {
  [K in keyof T as T[K] extends Function ? never : K]: T[K]
}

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
> = FieldApi<
  TFieldValue,
  TFieldError,
  FormApi<TFormData, TFormError, TSubmitMeta>
> &
  FieldComponentsMatchingType<TFieldComponents, TFieldValue>

interface SvelteSubscribeProps<TSourceData, TSelected> {
  selector: (state: TSourceData) => TSelected
  when?: (selected: NoInfer<TSelected>) => boolean
  children: Snippet<[NoInfer<TSelected>]>
}

export type SvelteFormSubscribeProps<
  TFormData,
  TFormError extends ScopedErrorTypes,
  TSelected,
> = SvelteSubscribeProps<FormState<TFormData, TFormError>, TSelected>

export type SvelteFormSubscribeComponent<
  TFormData,
  TFormError extends ScopedErrorTypes,
> = (new <const TSelected>(
  options: ComponentConstructorOptions<
    SvelteFormSubscribeProps<TFormData, TFormError, TSelected>
  >,
) => SvelteComponent) &
  Component<any> &
  WithoutFunction<Component>

export interface SvelteFormFieldProps<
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
  children: Snippet<
    [
      TanStackFieldApi<
        TFieldName,
        TFieldValue,
        ToFieldError<NoInfer<TFieldValidators>, TInheritedFieldError>,
        TFormData,
        TFormError,
        TFieldComponents,
        TSubmitMeta
      >,
    ]
  >
}

export type SvelteFormFieldComponent<
  TFormData,
  TFormError extends ScopedErrorTypes,
  TFieldComponents extends Record<string, Component<any>>,
  TSubmitMeta = undefined,
> = (new <
  TFieldName extends DeepKeys<TFormData>,
  const TFieldValidators extends FieldValidators<
    TFormData,
    TFieldName,
    DeepValue<TFormData, TFieldName>,
    TFormData,
    NoInfer<TSubmitMeta>
  >,
>(
  options: ComponentConstructorOptions<
    SvelteFormFieldProps<
      TFormData,
      TFieldName,
      DeepValue<TFormData, TFieldName>,
      TFieldValidators,
      ExtractSubfieldError<TFormError>,
      TFormData,
      TFormError,
      TFieldComponents,
      TSubmitMeta
    >
  >,
) => SvelteComponent) &
  Component<any> &
  WithoutFunction<Component>

export type SvelteFormArrayFieldComponent<
  TFormData,
  TFormError extends ScopedErrorTypes,
  TFieldComponents extends Record<string, Component<any>>,
  TSubmitMeta = undefined,
> = (new <
  TFieldName extends DeepKeysWhereValueIncludes<TFormData, Array<any>>,
  const TFieldValidators extends FieldValidators<
    TFormData,
    TFieldName,
    DeepValue<TFormData, TFieldName>,
    TFormData,
    NoInfer<TSubmitMeta>
  >,
>(
  options: ComponentConstructorOptions<
    SvelteFormFieldProps<
      TFormData,
      TFieldName,
      DeepValue<TFormData, TFieldName>,
      TFieldValidators,
      ExtractSubfieldError<TFormError>,
      TFormData,
      TFormError,
      TFieldComponents,
      TSubmitMeta
    >
  >,
) => SvelteComponent) &
  Component<any> &
  WithoutFunction<Component>

export type SvelteFormGroupSubscribeComponent<
  TGroupValue,
  TGroupError extends ScopedErrorTypes,
> = (new <const TSelected>(
  options: ComponentConstructorOptions<
    SvelteSubscribeProps<FormGroupState<TGroupValue, TGroupError>, TSelected>
  >,
) => SvelteComponent) &
  Component<any> &
  WithoutFunction<Component>

export type SvelteFormGroupFieldComponent<
  TFormData,
  TGroupValue,
  TInheritedFieldError,
  TFormError extends ScopedErrorTypes,
  TFieldComponents extends Record<string, Component<any>>,
  TSubmitMeta = undefined,
> = (new <
  TFieldName extends DeepKeys<TGroupValue>,
  const TFieldValidators extends FieldValidators<
    TGroupValue,
    TFieldName,
    DeepValue<TGroupValue, TFieldName>,
    TFormData,
    NoInfer<TSubmitMeta>
  >,
>(
  options: ComponentConstructorOptions<
    SvelteFormFieldProps<
      TGroupValue,
      TFieldName,
      DeepValue<TGroupValue, TFieldName>,
      TFieldValidators,
      TInheritedFieldError,
      TFormData,
      TFormError,
      TFieldComponents,
      TSubmitMeta
    >
  >,
) => SvelteComponent) &
  Component<any> &
  WithoutFunction<Component>

export type SvelteFormGroupArrayFieldComponent<
  TFormData,
  TGroupValue,
  TInheritedFieldError,
  TFormError extends ScopedErrorTypes,
  TFieldComponents extends Record<string, Component<any>>,
  TSubmitMeta = undefined,
> = (new <
  TFieldName extends DeepKeysWhereValueIncludes<TGroupValue, Array<any>>,
  const TFieldValidators extends FieldValidators<
    TGroupValue,
    TFieldName,
    DeepValue<TGroupValue, TFieldName>,
    TFormData,
    NoInfer<TSubmitMeta>
  >,
>(
  options: ComponentConstructorOptions<
    SvelteFormFieldProps<
      TGroupValue,
      TFieldName,
      DeepValue<TGroupValue, TFieldName>,
      TFieldValidators,
      TInheritedFieldError,
      TFormData,
      TFormError,
      TFieldComponents,
      TSubmitMeta
    >
  >,
) => SvelteComponent) &
  Component<any> &
  WithoutFunction<Component>

export interface SvelteFormGroupApi<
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
  Field: SvelteFormGroupFieldComponent<
    TFormData,
    TGroupValue,
    ExtractSubfieldError<TGroupError> | ExtractSubfieldError<TFormError>,
    TFormError,
    TFieldComponents,
    TSubmitMeta
  >
  ArrayField: SvelteFormGroupArrayFieldComponent<
    TFormData,
    TGroupValue,
    ExtractSubfieldError<TGroupError> | ExtractSubfieldError<TFormError>,
    TFormError,
    TFieldComponents,
    TSubmitMeta
  >
  Subscribe: SvelteFormGroupSubscribeComponent<TGroupValue, TGroupError>
}

export interface SvelteFormGroupProps<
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
  children: Snippet<
    [
      SvelteFormGroupApi<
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
      >,
    ]
  >
}

export type SvelteFormGroupComponent<
  TFormData,
  TFormError extends ScopedErrorTypes,
  TFieldComponents extends Record<string, Component<any>>,
  TSubmitMeta = undefined,
> = (new <
  TGroupName extends DeepKeys<TFormData>,
  TGroupValue extends DeepValue<TFormData, TGroupName>,
  const TGroupValidators extends FormGroupValidators<
    TGroupValue,
    NoInfer<TSubmitMeta>
  >,
  TSubmitReturn = void,
>(
  options: ComponentConstructorOptions<
    SvelteFormGroupProps<
      TFormData,
      TGroupName,
      TGroupValue,
      TGroupValidators,
      TFormError,
      TFieldComponents,
      TSubmitReturn,
      TSubmitMeta
    >
  >,
) => SvelteComponent) &
  Component<any> &
  WithoutFunction<Component>

export interface SvelteTanStackFormComponents<
  TFormData,
  TFormError extends ScopedErrorTypes,
  TFieldComponents extends Record<string, Component<any>> = Record<
    never,
    never
  >,
  TSubmitMeta = undefined,
> extends SvelteFieldComponentsType<TFieldComponents> {
  Field: SvelteFormFieldComponent<
    TFormData,
    TFormError,
    TFieldComponents,
    TSubmitMeta
  >
  ArrayField: SvelteFormArrayFieldComponent<
    TFormData,
    TFormError,
    TFieldComponents,
    TSubmitMeta
  >
  Subscribe: SvelteFormSubscribeComponent<TFormData, TFormError>
  FormGroup: SvelteFormGroupComponent<
    TFormData,
    TFormError,
    TFieldComponents,
    TSubmitMeta
  >
}
