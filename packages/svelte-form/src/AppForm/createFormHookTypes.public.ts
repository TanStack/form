import type {
  AnySvelteFormComponentMap,
  SvelteComponentTree,
  SvelteFormComponentMap,
  SvelteFormComponents,
} from './componentMap.public.js'
import type { CompatibleFormComponents } from './formComponent.public.js'
import type {
  CheckedFieldComponents,
  CheckedFormComponents,
  ReservedComponentName,
} from './componentNames.lib.js'
import type { getFormHookHelpers } from './getFormHookHelpers.public.js'
import type { TanStackFormApi } from '../formApiTypes.public.js'
import type { DefineFieldGroupFn } from '../FieldGroup/withFields.public.js'
import type {
  Editable,
  FormApi,
  FormOptions,
  FormOptionsLooseSchemaFn,
  FormOptionsStrictSchemaFn,
  GetFormErrorTypes,
  InferUnion,
  StandardSchemaInput,
  StandardSchemaV1,
  TanStackFormDefaultOptions,
} from '@tanstack/form-core'
import type {
  InferredFormOptions,
  OmittedSubmitReturn,
} from '@tanstack/form-core/internals'
import type { Component } from 'svelte'

/**
 * Components and default options shared by forms created with the same
 * `createAppForm` function.
 *
 * @typeParam TFormComponents - Library-managed. Do not specify explicitly.
 * @typeParam TFieldComponents - Library-managed. Do not specify explicitly.
 */
export interface CreateFormHookOptions<
  in out TFormComponents extends SvelteFormComponents = Record<never, never>,
  in out TFieldComponents extends SvelteComponentTree = Record<never, never>,
> {
  /**
   * Components available on each form. Register `{ Summary }` to render
   * `<form.Summary />`.
   *
   * See {@link getFormHookHelpers} to pass the form to a prop automatically.
   *
   * @default {}
   */
  formComponents?: TFormComponents &
    CompatibleFormComponents<
      NoInfer<TFormComponents>,
      TFormComponents,
      TFieldComponents
    > &
    CheckedFormComponents<NoInfer<TFormComponents>, ReservedComponentName>
  /**
   * Components available on fields. You can nest them in groups.
   * Register `{ inputs: { TextField } }` to render `<field.inputs.TextField />`.
   *
   * See {@link getFormHookHelpers} to pass the field to a prop automatically
   * or restrict a component to specific field value types.
   *
   * @default {}
   */
  fieldComponents?: TFieldComponents &
    CheckedFieldComponents<
      NoInfer<TFieldComponents>,
      ReservedComponentName | keyof NoInfer<TFormComponents>
    >
  /**
   * Setup-time defaults for forms, rendered fields and array fields, and form
   * groups. Field defaults also apply to group subfields rendered through
   * either the form or group API.
   *
   * Omitted local properties inherit their defaults. Explicit `undefined` clears
   * listener or invalid-submit defaults only with `replaceDefault`.
   * Listener arrays and invalid-submit callbacks accept
   * `{ value, behaviour }` defaults to select `replaceDefault`, `defaultFirst`,
   * or `localFirst`. Bare defaults use `replaceDefault`.
   */
  defaultOptions?: TanStackFormDefaultOptions
}

/**
 * Field components of one form, which join the ones of `createFormHook` on its
 * fields. A form imports the components it renders, so a page loads only the
 * components of its forms.
 *
 * @example
 * ```ts
 * const form = createAppForm(() => ({
 *   defaultValues: { dockerfile: '' },
 *   fieldComponents: { CodeEditorField },
 * }))
 * ```
 */
export interface FormFieldComponentsOption<
  TFieldComponents extends SvelteComponentTree,
> {
  fieldComponents?: TFieldComponents
}

/**
 * Field components of one form, checked against the ones of the hook: an entry
 * that the hook also has may only add to its namespace, or replace its
 * component with one that fits where the hook's is used. Form components of
 * the hook were checked against the hook's entries, so they keep working.
 */
type FittingFieldComponents<TAdded, TBase> = {
  [K in keyof TAdded]: K extends keyof TBase
    ? TBase[K] extends Component<any>
      ? TBase[K]
      : TAdded[K] extends Component<any>
        ? TBase[K]
        : FittingFieldComponents<TAdded[K], TBase[K]>
    : TAdded[K]
}

/**
 * The `fieldComponents` option of one form of a hook, checked against the
 * hook's components and the names the form uses.
 */
interface AppFormFieldComponentsOption<
  TFieldComponents extends SvelteComponentTree,
  TComponents extends AnySvelteFormComponentMap,
> {
  fieldComponents?: TFieldComponents &
    FittingFieldComponents<
      NoInfer<TFieldComponents>,
      TComponents['fieldComponents']
    > &
    CheckedFieldComponents<
      NoInfer<TFieldComponents>,
      ReservedComponentName | keyof TComponents['formComponents']
    >
}

/**
 * Joins two component trees like the runtime does: a component of `TAdded`
 * replaces the entry of `TBase` with its name, and shared namespaces merge.
 */
type MergeComponentTrees<TBase, TAdded> = [keyof TAdded] extends [never]
  ? TBase
  : {
      [K in keyof TBase | keyof TAdded]: K extends keyof TAdded
        ? K extends keyof TBase
          ? TBase[K] extends Component<any>
            ? TAdded[K]
            : TAdded[K] extends Component<any>
              ? TAdded[K]
              : MergeComponentTrees<TBase[K], TAdded[K]>
          : TAdded[K]
        : TBase[K & keyof TBase]
    }

/** The components of a hook with the field components of one form. */
export type WithFormFieldComponents<
  TComponents extends AnySvelteFormComponentMap,
  TFieldComponents extends SvelteComponentTree,
> = SvelteFormComponentMap<
  TComponents['formComponents'],
  MergeComponentTrees<TComponents['fieldComponents'], TFieldComponents>
>

/** Inferred options that carry the field components of one form. */
type AppFormInferredOptions<
  TComponents extends AnySvelteFormComponentMap,
  TFormData,
  TValidators,
  TSubmitReturn,
  TSubmitMeta,
  TFieldComponents extends SvelteComponentTree,
> = InferredFormOptions<
  TFormData,
  TValidators,
  TSubmitReturn,
  WithFormFieldComponents<TComponents, TFieldComponents>,
  TSubmitMeta
> &
  FormFieldComponentsOption<TFieldComponents>

/**
 * The signature of `createAppForm`. The returned form includes the hook's
 * registered components and infers error types from validators and
 * `onSubmit`. Omitting `onSubmit` adds no submission errors to the type.
 *
 * @typeParam TComponents - Library-managed. Do not specify explicitly.
 * @typeParam TFormData - Library-managed. Do not specify explicitly.
 * @typeParam TValidatorConfig - Library-managed. Do not specify explicitly.
 * @typeParam TValidators - Library-managed. Do not specify explicitly.
 * @typeParam TSubmitReturn - Library-managed. Do not specify explicitly.
 * @typeParam TSubmitMeta - Library-managed. Do not specify explicitly.
 */
export type CreateAppForm<TComponents extends AnySvelteFormComponentMap> = <
  TFormData,
  const TValidatorConfig extends unknown[],
  TValidators,
  // void lets omitted onSubmit resolve to no error type
  TSubmitReturn = void,
  TSubmitMeta = undefined,
  const TFieldComponents extends SvelteComponentTree = Record<never, never>,
>(
  options: () => FormOptions<
    TFormData,
    TValidatorConfig,
    TValidators,
    TSubmitReturn,
    unknown,
    TSubmitMeta
  > &
    AppFormFieldComponentsOption<TFieldComponents, TComponents>,
) => TanStackFormApi<
  FormApi<
    TFormData,
    GetFormErrorTypes<TValidators, TSubmitReturn>,
    TSubmitMeta
  >,
  WithFormFieldComponents<TComponents, TFieldComponents>
>

type AppFormStrictSchemaFn<TComponents extends AnySvelteFormComponentMap> = <
  TSchema extends StandardSchemaV1<any, any>,
  const TValidatorConfig extends unknown[],
  TValidators,
  TSubmitReturn = OmittedSubmitReturn,
  TSubmitMeta = undefined,
  const TFieldComponents extends SvelteComponentTree = Record<never, never>,
>(
  schema: TSchema,
  options: FormOptions<
    NoInfer<StandardSchemaInput<TSchema>>,
    TValidatorConfig,
    TValidators,
    TSubmitReturn,
    unknown,
    TSubmitMeta
  > &
    AppFormFieldComponentsOption<TFieldComponents, TComponents>,
) => AppFormInferredOptions<
  TComponents,
  NoInfer<StandardSchemaInput<TSchema>>,
  TValidators,
  TSubmitReturn,
  TSubmitMeta,
  TFieldComponents
>

type AppFormLooseSchemaFn<TComponents extends AnySvelteFormComponentMap> = <
  TSchema extends StandardSchemaV1<any, any>,
  const TFormData extends Editable<StandardSchemaInput<TSchema>>,
  const TValidatorConfig extends unknown[],
  TValidators,
  TSubmitReturn = OmittedSubmitReturn,
  TSubmitMeta = undefined,
  const TFieldComponents extends SvelteComponentTree = Record<never, never>,
>(
  schema: TSchema,
  options: Omit<
    FormOptions<
      InferUnion<TFormData, StandardSchemaInput<TSchema>>,
      TValidatorConfig,
      TValidators,
      TSubmitReturn,
      unknown,
      TSubmitMeta
    >,
    'defaultValues'
  > & {
    defaultValues: TFormData
  } & AppFormFieldComponentsOption<TFieldComponents, TComponents>,
) => AppFormInferredOptions<
  TComponents,
  InferUnion<TFormData, StandardSchemaInput<TSchema>>,
  TValidators,
  TSubmitReturn,
  TSubmitMeta,
  TFieldComponents
>

/**
 * Reusable options of an app form. Their `fieldComponents` travel with them, so
 * every form made from them has those components.
 */
export interface AppFormOptionsApi<
  TComponents extends AnySvelteFormComponentMap,
> {
  <
    TFormData,
    const TValidatorConfig extends unknown[],
    TValidators,
    TSubmitReturn = OmittedSubmitReturn,
    TSubmitMeta = undefined,
    const TFieldComponents extends SvelteComponentTree = Record<never, never>,
  >(
    options: FormOptions<
      TFormData,
      TValidatorConfig,
      TValidators,
      TSubmitReturn,
      unknown,
      TSubmitMeta
    > &
      AppFormFieldComponentsOption<TFieldComponents, TComponents>,
  ): AppFormInferredOptions<
    TComponents,
    TFormData,
    TValidators,
    TSubmitReturn,
    TSubmitMeta,
    TFieldComponents
  >

  /** Like `formOptions.strictSchema`, with the `fieldComponents` of a form. */
  strictSchema: AppFormStrictSchemaFn<TComponents> &
    FormOptionsStrictSchemaFn<TComponents>
  /** Like `formOptions.looseSchema`, with the `fieldComponents` of a form. */
  looseSchema: AppFormLooseSchemaFn<TComponents> &
    FormOptionsLooseSchemaFn<TComponents>
}

/**
 * Helpers for creating forms, reusable options and field groups with the
 * components registered in `createFormHook`.
 *
 * @typeParam TComponents - Library-managed. Do not specify explicitly.
 */
export interface AppFormHookResult<
  TComponents extends AnySvelteFormComponentMap,
> {
  /**
   * Defines reusable form options that preserve the types of this hook's
   * registered components.
   *
   * Use `SvelteForm<typeof appFormOptions>` to accept any Svelte form with
   * this hook's registered form and field components. Use the type of the
   * returned options object to also preserve a specific form's field names
   * and value types.
   *
   * @example
   * ```ts
   * // A toolbar needs only the registered components.
   * type ToolbarForm = SvelteForm<typeof appFormOptions>
   *
   * // A profile editor also needs the name field.
   * const profileOptions = appFormOptions({ defaultValues: { name: '' } })
   * type ProfileForm = SvelteForm<typeof profileOptions>
   * ```
   */
  appFormOptions: AppFormOptionsApi<TComponents>
  /**
   * Defines a reusable field group whose fields have access to this hook's
   * registered field components. Use `bindComponent` on the result to map
   * the group's fields to paths in a form.
   *
   * @example
   * ```ts
   * const contact = defineAppFieldGroup(({ strict }) => ({
   *   name: strict<string>(),
   *   email: strict<string>(),
   * }))
   * ```
   */
  defineAppFieldGroup: DefineFieldGroupFn<TComponents['fieldComponents']>
  /**
   * Creates a form with this hook's default options and registered form
   * and field components.
   *
   * Call this during component initialization. When reactive values read by
   * the options function change, Svelte updates the same form instance.
   *
   * @example
   * ```ts
   * const form = createAppForm(() => ({
   *   defaultValues: { name: '' },
   *   onSubmit: ({ value }) => saveProfile(value),
   * }))
   * ```
   */
  createAppForm: CreateAppForm<TComponents>
}
