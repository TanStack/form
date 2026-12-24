import Field from './Field.svelte'
import FormGroup from './FormGroup.svelte'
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
import type { SvelteFieldComponentsType } from '../fieldComponentsType.lib.js'
import type { SvelteComponentTree } from '../AppForm/componentMap.public.js'
import type {
  AcceptsFieldBrand,
  ExactFieldBrand,
} from '../AppForm/helpers/fieldComponent.lib.js'

export { Field, FormGroup }

export type WithoutFunction<T> = {
  [K in keyof T as T[K] extends Function ? never : K]: T[K]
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

type FilteredFieldComponents<
  TFieldComponents extends SvelteComponentTree,
  TTargetValue,
> = {
  [
    K in keyof TFieldComponents as TFieldComponents[K] extends Component<any>
      ? CompatibleFieldKey<K, TFieldComponents[K], TTargetValue>
      : K
  ]: TFieldComponents[K] extends infer TComp extends Component<any>
    ? TComp
    : TFieldComponents[K] extends SvelteComponentTree
      ? FieldComponentsMatchingType<TFieldComponents[K], TTargetValue>
      : never
}

type FieldComponentsMatchingType<
  TFieldComponents extends SvelteComponentTree,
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
  TFieldComponents extends SvelteComponentTree,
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
  TFieldComponents extends SvelteComponentTree,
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

/**
 * Props for `ArrayField` on a form, form group or field group.
 *
 * By default, the field updates when the array structure changes, such as
 * when you add, remove or move an item.
 *
 * @typeParam TFieldData - Library-managed. Do not specify explicitly.
 * @typeParam TFieldName - Library-managed. Do not specify explicitly.
 * @typeParam TFieldValue - Library-managed. Do not specify explicitly.
 * @typeParam TFieldValidators - Library-managed. Do not specify explicitly.
 * @typeParam TInheritedFieldError - Library-managed. Do not specify explicitly.
 * @typeParam TFormData - Library-managed. Do not specify explicitly.
 * @typeParam TFormError - Library-managed. Do not specify explicitly.
 * @typeParam TFieldComponents - Library-managed. Do not specify explicitly.
 * @typeParam TSubmitMeta - Library-managed. Do not specify explicitly.
 */
export interface SvelteFormArrayFieldProps<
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
  TFieldComponents extends SvelteComponentTree,
  TSubmitMeta = undefined,
> extends SvelteFormFieldProps<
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
   * Whether `ArrayField` tracks changes to the array field's meta as well
   * as changes to the array structure.
   *
   * Enable this when the snippet displays `field.errors` or reads flags
   * such as `field.meta.isBlurred`. This does not subscribe to every
   * change in an item's value.
   *
   * @default false
   */
  subscribeToMeta?: boolean
}

export type SvelteFormFieldComponent<
  TForm,
  TFieldComponents extends SvelteComponentTree,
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
  TFieldComponents extends SvelteComponentTree,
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
    SvelteFormArrayFieldProps<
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
  TFieldComponents extends SvelteComponentTree,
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
  TFieldComponents extends SvelteComponentTree,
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
    SvelteFormArrayFieldProps<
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
  TFieldComponents extends SvelteComponentTree,
> extends FormGroupApi<TGroupValue, TGroupError, TForm> {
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
  TFieldComponents extends SvelteComponentTree,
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
  TFieldComponents extends SvelteComponentTree,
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
  TFieldComponents extends SvelteComponentTree = Record<never, never>,
> extends SvelteFieldComponentsType<TFieldComponents> {
  Field: SvelteFormFieldComponent<TForm, TFieldComponents>
  ArrayField: SvelteFormArrayFieldComponent<TForm, TFieldComponents>
  Subscribe: SvelteFormSubscribeComponent<
    FormDataOf<TForm>,
    FormErrorTypesOf<TForm>
  >
  FormGroup: SvelteFormGroupComponent<TForm, TFieldComponents>
}
