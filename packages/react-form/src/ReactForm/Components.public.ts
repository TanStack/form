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
import type { ReactComponentTree } from '../AppForm/componentMap.public'
import type {
  AcceptsFieldBrand,
  ExactFieldBrand,
} from '../AppForm/helpers/fieldComponent.lib'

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
  TComponent extends LazyExoticComponent<infer TInner>
    ? UnwrapComponent<TInner>
    : TComponent extends MemoExoticComponent<infer TInner>
      ? UnwrapComponent<TInner>
      : TComponent

type FilteredFieldComponents<
  in out TFieldComponents extends ReactComponentTree,
  in out TTargetValue,
> = {
  [
    K in keyof TFieldComponents as TFieldComponents[K] extends FunctionComponent<any>
      ? CompatibleFieldKey<
          K,
          UnwrapComponent<TFieldComponents[K]>,
          TTargetValue
        >
      : K
  ]: TFieldComponents[K] extends infer TComp extends FunctionComponent<any>
    ? TComp
    : TFieldComponents[K] extends ReactComponentTree
      ? FieldComponentsMatchingType<TFieldComponents[K], TTargetValue>
      : never
}

type FieldComponentsMatchingType<
  TFieldComponents extends ReactComponentTree,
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
  TFieldComponents extends ReactComponentTree,
  TSubmitMeta = undefined,
> = FieldApi<
  TFieldValue,
  TFieldError,
  FormApi<TFormData, TFormError, TSubmitMeta>
> &
  FieldComponentsMatchingType<TFieldComponents, TFieldValue>

/**
 * Subscribe to `form.atom` (full form state). The selector receives the full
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
    TFieldName,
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
      TFieldName,
      TFieldValue,
      NoInfer<ToFieldError<TFieldValidators, TInheritedFieldError>>,
      TFormData,
      TFormError,
      TFieldComponents,
      TSubmitMeta
    >,
  ) => ReactNode
}

export interface ReactFormArrayFieldProps<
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
  in out TFormData,
  in out TFormError extends ScopedErrorTypes,
  in out TFieldComponents extends ReactComponentTree,
  TSubmitMeta = undefined,
> = {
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
    props: ReactFormFieldProps<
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
  ): ReactNode
}

export type ReactFormArrayFieldComponent<
  in out TFormData,
  in out TFormError extends ScopedErrorTypes,
  in out TFieldComponents extends ReactComponentTree,
  TSubmitMeta = undefined,
> = {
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
    props: ReactFormArrayFieldProps<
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
  in out TFormData,
  in out TGroupValue,
  in out TInheritedFieldError,
  in out TFormError extends ScopedErrorTypes,
  in out TFieldComponents extends ReactComponentTree,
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
    props: ReactFormFieldProps<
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
  ): ReactNode
}

export type ReactFormGroupArrayFieldComponent<
  in out TFormData,
  in out TGroupValue,
  in out TInheritedFieldError,
  in out TFormError extends ScopedErrorTypes,
  in out TFieldComponents extends ReactComponentTree,
  TSubmitMeta = undefined,
> = {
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
    props: ReactFormArrayFieldProps<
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
  ): ReactNode
}

export interface ReactFormGroupApi<
  in out TFormData,
  in out _TGroupName,
  in out TGroupValue,
  in out TGroupError extends ScopedErrorTypes,
  in out TFormError extends ScopedErrorTypes,
  in out TFieldComponents extends ReactComponentTree,
  TSubmitMeta = undefined,
> extends FormGroupApi<
  TGroupValue,
  TGroupError,
  FormApi<TFormData, TFormError, TSubmitMeta>
> {
  Field: ReactFormGroupFieldComponent<
    TFormData,
    TGroupValue,
    ExtractSubfieldError<TGroupError> | ExtractSubfieldError<TFormError>,
    TFormError,
    TFieldComponents,
    TSubmitMeta
  >
  ArrayField: ReactFormGroupArrayFieldComponent<
    TFormData,
    TGroupValue,
    ExtractSubfieldError<TGroupError> | ExtractSubfieldError<TFormError>,
    TFormError,
    TFieldComponents,
    TSubmitMeta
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
      TFormData,
      TGroupName,
      TGroupValue,
      ToFormGroupErrorTypes<NoInfer<TGroupValidators>, NoInfer<TSubmitReturn>>,
      TFormError,
      TFieldComponents,
      TSubmitMeta
    >,
  ) => ReactNode
}

export interface ReactFormGroupComponent<
  in out TFormData,
  in out TFormError extends ScopedErrorTypes,
  in out TFieldComponents extends ReactComponentTree,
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
    props: ReactFormGroupProps<
      TFormData,
      TGroupName,
      TGroupValue,
      TGroupValidators,
      TFormError,
      TFieldComponents,
      TSubmitReturn,
      TSubmitMeta
    >,
  ): ReactNode
}

export interface ReactTanStackFormComponents<
  in out TFormData,
  in out TFormError extends ScopedErrorTypes,
  in out TFieldComponents extends ReactComponentTree,
  TSubmitMeta = undefined,
> {
  /**
   * TODO docs
   */
  Field: ReactFormFieldComponent<
    TFormData,
    TFormError,
    TFieldComponents,
    TSubmitMeta
  >

  ArrayField: ReactFormArrayFieldComponent<
    TFormData,
    TFormError,
    TFieldComponents,
    TSubmitMeta
  >

  Subscribe: ReactFormSubscribeComponent<TFormData, TFormError>

  FormGroup: ReactFormGroupComponent<
    TFormData,
    TFormError,
    TFieldComponents,
    TSubmitMeta
  >
}
