import { formOptions } from '@tanstack/form-core'
import { createInternalForm } from '../createForm.svelte.js'
import { defineFieldGroup } from '../FieldGroup/withFields.public.js'
import { createAppFormInitializer } from './initializeAppForm.lib.js'
import type {
  AppFormHookResult,
  CreateAppForm,
  CreateFormHookOptions,
} from './createFormHookTypes.public.js'
import type {
  SvelteComponentTree,
  SvelteFormComponents,
} from './componentMap.public.js'
import type { AnyFormOptions } from '@tanstack/form-core'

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
