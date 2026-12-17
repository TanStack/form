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
import type { SvelteComponentTree } from './AppForm/componentMap.public'
import type { FormFieldComponents } from './FormFieldComponents.public'

export type WithoutFunction<T> = {
  [K in keyof T as T[K] extends Function ? never : K]: T[K]
}

export type TanStackFieldApi<TFieldValue, TFieldError, TForm> = FieldApi<
  TFieldValue,
  TFieldError,
  TForm
>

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
        FormApi<TFormData, TFormError, TSubmitMeta>
      >,
    ]
  >
}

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
  TSubmitMeta = undefined,
> extends SvelteFormFieldProps<
  TFieldData,
  TFieldName,
  TFieldValue,
  TFieldValidators,
  TInheritedFieldError,
  TFormData,
  TFormError,
  TSubmitMeta
> {
  /**
   * Whether `ArrayField` also updates when the array field's meta changes.
   *
   * - Set to `true` when the snippet reads `field.meta`, including
   *   validation errors and flags from subfields.
   * - This option does not subscribe to every change in individual item values.
   *
   * @default false
   */
  subscribeToMeta?: boolean
}

export type SvelteFormFieldComponent<TForm> = (new <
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
      SubmitMetaOf<TForm>
    >
  >,
) => SvelteComponent) &
  Component<any> &
  WithoutFunction<Component>

export type SvelteFormArrayFieldComponent<TForm> = (new <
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
> extends FormGroupApi<TGroupValue, TGroupError, TForm> {
  Field: SvelteFormGroupFieldComponent<
    TGroupValue,
    | ExtractSubfieldError<TGroupError>
    | ExtractSubfieldError<FormErrorTypesOf<TForm>>,
    TForm
  >
  ArrayField: SvelteFormGroupArrayFieldComponent<
    TGroupValue,
    | ExtractSubfieldError<TGroupError>
    | ExtractSubfieldError<FormErrorTypesOf<TForm>>,
    TForm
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
        FormApi<TFormData, TFormError, TSubmitMeta>
      > &
        FormFieldComponents<
          TGroupValue,
          TFormData,
          TFieldComponents,
          SvelteFormGroupApi<
            TGroupValue,
            ToFormGroupErrorTypes<
              NoInfer<TGroupValidators>,
              NoInfer<TSubmitReturn>
            >,
            FormApi<TFormData, TFormError, TSubmitMeta>
          >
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
  Field: SvelteFormFieldComponent<TForm>
  ArrayField: SvelteFormArrayFieldComponent<TForm>
  Subscribe: SvelteFormSubscribeComponent<
    FormDataOf<TForm>,
    FormErrorTypesOf<TForm>
  >
  FormGroup: SvelteFormGroupComponent<TForm, TFieldComponents>
}
