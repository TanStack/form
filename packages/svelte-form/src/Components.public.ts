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
  Component,
  ComponentConstructorOptions,
  Snippet,
  SvelteComponent,
} from 'svelte'
import type { SvelteFieldComponentsType } from './fieldComponentsType.lib'
import type { SvelteFormElements } from './formAs.public'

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
  TFieldValue,
  TFieldError,
  TForm,
  TFieldComponents extends Record<string, Component<any>>,
> = FieldApi<TFieldValue, TFieldError, TForm> &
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
        TFieldValue,
        ToFieldError<NoInfer<TFieldValidators>, TInheritedFieldError>,
        FormApi<TFormData, TFormError, TSubmitMeta>,
        TFieldComponents
      >,
    ]
  >
}

export type SvelteFormFieldComponent<
  TForm,
  TFieldComponents extends Record<string, Component<any>>,
> = (new <
  TFieldName extends DeepKeys<FormDataOf<TForm>>,
  const TFieldValidators extends FieldValidators<
    FormDataOf<TForm>,
    DeepValue<FormDataOf<TForm>, TFieldName>,
    FormDataOf<TForm>,
    NoInfer<SubmitMetaOf<TForm>>
  >,
>(
  options: ComponentConstructorOptions<
    SvelteFormFieldProps<
      FormDataOf<TForm>,
      TFieldName,
      DeepValue<FormDataOf<TForm>, TFieldName>,
      TFieldValidators,
      ExtractSubfieldError<FormErrorTypesOf<TForm>>,
      FormDataOf<TForm>,
      FormErrorTypesOf<TForm>,
      TFieldComponents,
      SubmitMetaOf<TForm>
    >
  >,
) => SvelteComponent) &
  Component<any> &
  WithoutFunction<Component>

export type SvelteFormArrayFieldComponent<
  TForm,
  TFieldComponents extends Record<string, Component<any>>,
> = (new <
  TFieldName extends DeepKeysWhereValueIncludes<FormDataOf<TForm>, Array<any>>,
  const TFieldValidators extends FieldValidators<
    FormDataOf<TForm>,
    DeepValue<FormDataOf<TForm>, TFieldName>,
    FormDataOf<TForm>,
    NoInfer<SubmitMetaOf<TForm>>
  >,
>(
  options: ComponentConstructorOptions<
    SvelteFormFieldProps<
      FormDataOf<TForm>,
      TFieldName,
      DeepValue<FormDataOf<TForm>, TFieldName>,
      TFieldValidators,
      ExtractSubfieldError<FormErrorTypesOf<TForm>>,
      FormDataOf<TForm>,
      FormErrorTypesOf<TForm>,
      TFieldComponents,
      SubmitMetaOf<TForm>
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
  TGroupValue,
  TInheritedFieldError,
  TForm,
  TFieldComponents extends Record<string, Component<any>>,
> = (new <
  TFieldName extends DeepKeys<TGroupValue>,
  const TFieldValidators extends FieldValidators<
    TGroupValue,
    DeepValue<TGroupValue, TFieldName>,
    FormDataOf<TForm>,
    NoInfer<SubmitMetaOf<TForm>>
  >,
>(
  options: ComponentConstructorOptions<
    SvelteFormFieldProps<
      TGroupValue,
      TFieldName,
      DeepValue<TGroupValue, TFieldName>,
      TFieldValidators,
      TInheritedFieldError,
      FormDataOf<TForm>,
      FormErrorTypesOf<TForm>,
      TFieldComponents,
      SubmitMetaOf<TForm>
    >
  >,
) => SvelteComponent) &
  Component<any> &
  WithoutFunction<Component>

export type SvelteFormGroupArrayFieldComponent<
  TGroupValue,
  TInheritedFieldError,
  TForm,
  TFieldComponents extends Record<string, Component<any>>,
> = (new <
  TFieldName extends DeepKeysWhereValueIncludes<TGroupValue, Array<any>>,
  const TFieldValidators extends FieldValidators<
    TGroupValue,
    DeepValue<TGroupValue, TFieldName>,
    FormDataOf<TForm>,
    NoInfer<SubmitMetaOf<TForm>>
  >,
>(
  options: ComponentConstructorOptions<
    SvelteFormFieldProps<
      TGroupValue,
      TFieldName,
      DeepValue<TGroupValue, TFieldName>,
      TFieldValidators,
      TInheritedFieldError,
      FormDataOf<TForm>,
      FormErrorTypesOf<TForm>,
      TFieldComponents,
      SubmitMetaOf<TForm>
    >
  >,
) => SvelteComponent) &
  Component<any> &
  WithoutFunction<Component>

export interface SvelteFormGroupApi<
  TGroupValue,
  TGroupError extends ScopedErrorTypes,
  TForm,
  TFieldComponents extends Record<string, Component<any>>,
>
  extends FormGroupApi<TGroupValue, TGroupError, TForm>, SvelteFormElements {
  Field: SvelteFormGroupFieldComponent<
    TGroupValue,
    | ExtractSubfieldError<TGroupError>
    | ExtractSubfieldError<FormErrorTypesOf<TForm>>,
    TForm,
    TFieldComponents
  >
  ArrayField: SvelteFormGroupArrayFieldComponent<
    TGroupValue,
    | ExtractSubfieldError<TGroupError>
    | ExtractSubfieldError<FormErrorTypesOf<TForm>>,
    TForm,
    TFieldComponents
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
        TGroupValue,
        ToFormGroupErrorTypes<
          NoInfer<TGroupValidators>,
          NoInfer<TSubmitReturn>
        >,
        FormApi<TFormData, TFormError, TSubmitMeta>,
        TFieldComponents
      >,
    ]
  >
}

export type SvelteFormGroupComponent<
  TForm,
  TFieldComponents extends Record<string, Component<any>>,
> = (new <
  TGroupName extends DeepKeys<FormDataOf<TForm>>,
  TGroupValue extends DeepValue<FormDataOf<TForm>, TGroupName>,
  const TGroupValidators extends FormGroupValidators<
    TGroupValue,
    NoInfer<SubmitMetaOf<TForm>>
  >,
  TSubmitReturn = void,
>(
  options: ComponentConstructorOptions<
    SvelteFormGroupProps<
      FormDataOf<TForm>,
      TGroupName,
      TGroupValue,
      TGroupValidators,
      FormErrorTypesOf<TForm>,
      TFieldComponents,
      TSubmitReturn,
      SubmitMetaOf<TForm>
    >
  >,
) => SvelteComponent) &
  Component<any> &
  WithoutFunction<Component>

export interface SvelteTanStackFormComponents<
  TForm,
  TFieldComponents extends Record<string, Component<any>> = Record<
    never,
    never
  >,
> extends SvelteFieldComponentsType<TFieldComponents> {
  Field: SvelteFormFieldComponent<TForm, TFieldComponents>
  ArrayField: SvelteFormArrayFieldComponent<TForm, TFieldComponents>
  Subscribe: SvelteFormSubscribeComponent<
    FormDataOf<TForm>,
    FormErrorTypesOf<TForm>
  >
  FormGroup: SvelteFormGroupComponent<TForm, TFieldComponents>
}
