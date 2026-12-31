import { formOptions } from '@tanstack/form-core'
import { createInternalForm } from '../SvelteForm/SvelteFormApi.lib.svelte.js'
import { defineFieldGroup } from '../FieldGroup/withFields.public.js'
import { createAppFormInitializer } from './initializeAppForm.lib.js'
import type {
  AnySvelteFormComponentMap,
  SvelteComponentTree,
  SvelteFormComponents,
} from './componentMap.public.js'
import type { CompatibleFormComponents } from './helpers/formComponent.public.js'
import type { getFormHookHelpers } from './helpers/getFormHookHelpers.public.js'
import type { InferredFormApi } from '../SvelteForm/formApiTypes.public.js'
import type { DefineFieldGroupFn } from '../FieldGroup/withFields.public.js'
import type {
  AnyFormOptions,
  FormApi,
  GetFormErrorTypes,
  TanStackFormDefaultOptions,
} from '@tanstack/form-core'
import type {
  AppFormOptions,
  AppFormOptionsApi,
} from './appFormOptions.public.js'
import type { WithLocalFields } from '../utils.lib.js'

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
    >
  /**
   * Components available on fields. You can nest them in groups.
   * Register `{ inputs: { TextField } }` to render `<field.inputs.TextField />`.
   *
   * See {@link getFormHookHelpers} to pass the field to a prop automatically
   * or restrict a component to specific field value types.
   *
   * @default {}
   */
  fieldComponents?: TFieldComponents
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
 * @typeParam TLocalFields - Library-managed. Do not specify explicitly.
 */
export type CreateAppForm<TComponents extends AnySvelteFormComponentMap> = <
  TFormData,
  const TValidatorConfig extends unknown[],
  TValidators,
  // void lets omitted onSubmit resolve to no error type
  TSubmitReturn = void,
  TSubmitMeta = undefined,
  const TLocalFields extends SvelteComponentTree | undefined = undefined,
>(
  options: () => AppFormOptions<
    TFormData,
    TValidatorConfig,
    TValidators,
    TSubmitReturn,
    TSubmitMeta,
    TLocalFields
  >,
) => InferredFormApi<
  FormApi<
    TFormData,
    GetFormErrorTypes<TValidators, TSubmitReturn>,
    TSubmitMeta
  >,
  WithLocalFields<TComponents, TLocalFields>
>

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
   * Use `TanStackForm<typeof appFormOptions>` to accept any Svelte form with
   * this hook's registered form and field components. Use the type of the
   * returned options object to also preserve a specific form's field names
   * and value types.
   *
   * @example
   * ```ts
   * // A toolbar needs only the registered components.
   * type ToolbarForm = TanStackForm<typeof appFormOptions>
   *
   * // A profile editor also needs the name field.
   * const profileOptions = appFormOptions({ defaultValues: { name: '' } })
   * type ProfileForm = TanStackForm<typeof profileOptions>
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

/**
 * Creates a `createAppForm` function that shares component registrations and
 * default options across forms.
 *
 * Use the returned `appFormOptions` and `defineAppFieldGroup` helpers to
 * keep those component types in reusable options and field groups.
 *
 * @typeParam TFormComponents - Library-managed. Do not specify explicitly.
 * @typeParam TFieldComponents - Library-managed. Do not specify explicitly.
 *
 * @example
 * ```svelte
 * <script lang="ts">
 *   // Choose the names available on forms and fields.
 *   const { createAppForm } = createFormHook({
 *     formComponents: { SubmitButton },
 *     fieldComponents: { inputs: { TextField } },
 *   })
 *
 *   // Create a form with those components.
 *   const form = createAppForm(() => ({ defaultValues: { name: '' } }))
 * </script>
 *
 * <!-- Render the registered components. -->
 * <form.Field name="name">
 *   {#snippet children(field)}
 *     <field.inputs.TextField label="Name" />
 *   {/snippet}
 * </form.Field>
 * <form.SubmitButton />
 * ```
 */
export function createFormHook<
  const TFormComponents extends SvelteFormComponents = Record<never, never>,
  const TFieldComponents extends SvelteComponentTree = Record<never, never>,
>(
  createOptions: CreateFormHookOptions<TFormComponents, TFieldComponents>,
): AppFormHookResult<{
  formComponents: TFormComponents
  fieldComponents: TFieldComponents
}> {
  const initializeAppForm = createAppFormInitializer(createOptions)

  function createAppFormImpl(options: () => AnyFormOptions) {
    return createInternalForm(options, initializeAppForm)
  }
  const createAppForm = createAppFormImpl as never as CreateAppForm<{
    formComponents: TFormComponents
    fieldComponents: TFieldComponents
  }>

  return {
    appFormOptions: formOptions as never,
    defineAppFieldGroup: defineFieldGroup as never,
    createAppForm,
  }
}
