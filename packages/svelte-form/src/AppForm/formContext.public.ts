import type { AnyFormOptions, FormOptionsApi } from '@tanstack/form-core'
import type { SvelteForm } from '../types.public'

/**
 * A typed form context, in the shape of Svelte's own `createContext`: a getter
 * and a setter.
 *
 * - The getter reads the form of its own setter. Without one above it, it reads
 *   the form of the nearest registered form component, and throws without
 *   either. Other pairs' setters do not affect it.
 * - The setter makes a form available to the children of the component that
 *   calls it.
 *
 * Call both during component initialization.
 */
export type FormContext<
  TOptions extends AnyFormOptions | FormOptionsApi<unknown>,
> = [
  get: () => SvelteForm<TOptions>,
  set: (form: SvelteForm<TOptions>) => SvelteForm<TOptions>,
]

/**
 * Creates a typed form context for the forms of one set of options.
 *
 * Obtain this helper from `getFormHookHelpers().formContext`.
 *
 * @example
 * ```ts
 * const { formContext } = getFormHookHelpers()
 *
 * export const [getProfileForm, setProfileForm] =
 *   formContext.create(profileOptions)
 * ```
 *
 * ```svelte
 * <!-- Profile.svelte -->
 * <script lang="ts">
 *   const form = useAppForm(() => profileOptions)
 *   setProfileForm(form)
 * </script>
 *
 * <!-- ProfileSummary.svelte, anywhere below it -->
 * <script lang="ts">
 *   const form = getProfileForm()
 * </script>
 * ```
 */
export interface FormContextHelper {
  create<TOptions extends AnyFormOptions | FormOptionsApi<unknown>>(
    options: TOptions,
  ): FormContext<TOptions>
}
