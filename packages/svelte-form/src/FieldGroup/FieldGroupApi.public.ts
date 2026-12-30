import type {
  DeepKeys,
  DeepKeysWhereValueIncludes,
  DeepValue,
  FieldValidators,
  FormApiArrayMethods,
  FormApiFieldMethods,
  FormState,
  ScopedErrorTypes,
  ValidationIssue,
} from '@tanstack/form-core'
import type {
  Component,
  ComponentConstructorOptions,
  SvelteComponent,
} from 'svelte'
import type {
  SvelteFormArrayFieldProps,
  SvelteFormFieldProps,
  WithoutFunction,
} from '../SvelteForm/Components.public.js'
import type { SvelteComponentTree } from '../AppForm/componentMap.public.js'
import type { ReadonlyAtom } from '@tanstack/svelte-store'
import type { SvelteFieldComponentsType } from '../fieldComponentsType.lib.js'

export type FieldGroupFieldComponent<
  TFieldData,
  TFieldComponents extends SvelteComponentTree,
> = (new <const TFieldName extends DeepKeys<TFieldData>>(
  options: ComponentConstructorOptions<
    SvelteFormFieldProps<
      TFieldData,
      TFieldName,
      DeepValue<TFieldData, TFieldName>,
      FieldValidators<
        TFieldData,
        DeepValue<TFieldData, TFieldName>,
        unknown,
        any
      >,
      ValidationIssue,
      unknown,
      ScopedErrorTypes,
      TFieldComponents,
      any
    >
  >,
) => SvelteComponent) &
  Component<any> &
  WithoutFunction<Component>

export type FieldGroupArrayFieldComponent<
  TFieldData,
  TFieldComponents extends SvelteComponentTree,
> = (new <
  const TFieldName extends DeepKeysWhereValueIncludes<TFieldData, Array<any>>,
>(
  options: ComponentConstructorOptions<
    SvelteFormArrayFieldProps<
      TFieldData,
      TFieldName,
      DeepValue<TFieldData, TFieldName>,
      FieldValidators<
        TFieldData,
        DeepValue<TFieldData, TFieldName>,
        unknown,
        any
      >,
      ValidationIssue,
      unknown,
      ScopedErrorTypes,
      TFieldComponents,
      any
    >
  >,
) => SvelteComponent) &
  Component<any> &
  WithoutFunction<Component>

export interface FieldGroupApi<
  TFieldData,
  TFieldComponents extends SvelteComponentTree = Record<never, never>,
>
  extends
    FormApiFieldMethods<TFieldData>,
    FormApiArrayMethods<TFieldData>,
    SvelteFieldComponentsType<TFieldComponents> {
  store: ReadonlyAtom<TFieldData>
  /**
   * The values of the field group, reactive per key like `form.state`:
   * `{fields.value.start}`.
   */
  readonly value: TFieldData
  /**
   * The state of the form the field group is in, reactive per key like
   * `form.state`. A field group fits several forms, so its `values` are
   * `unknown`: read the group's own with `value`.
   */
  readonly state: FieldGroupFormState
  Field: FieldGroupFieldComponent<TFieldData, TFieldComponents>
  ArrayField: FieldGroupArrayFieldComponent<TFieldData, TFieldComponents>
}

export type AnyFieldGroupApi = FieldGroupApi<any, SvelteComponentTree>
export type FieldGroupFormState = FormState<unknown, ScopedErrorTypes>
