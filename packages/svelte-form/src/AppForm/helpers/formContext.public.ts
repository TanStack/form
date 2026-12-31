import type { AnyFormOptions, FormOptionsApi } from '@tanstack/form-core'
import type { TanStackForm } from '../../types.public.js'

/**
 * A getter and setter that share a form through the same Svelte context.
 *
 * Destructure the pair as `[getForm, setForm]`. Call each function during
 * component initialization.
 *
 * - `getForm()` returns the form from the nearest ancestor that called
 *   `setForm`. It throws if no ancestor provided a form with this setter.
 * - `setForm(form)` makes the form available to descendants and returns it.
 *
 * @typeParam TOptions - Library-managed. Do not specify explicitly.
 */
export type FormContext<
  TOptions extends AnyFormOptions | FormOptionsApi<unknown>,
> = [
  get: () => TanStackForm<TOptions>,
  set: (form: TanStackForm<TOptions>) => TanStackForm<TOptions>,
]

/**
 * Creates typed Svelte contexts so descendants can access a form without
 * receiving it as a prop.
 *
 * Use `getFormHookHelpers().formContext` to access this helper.
 */
export interface FormContextHelper {
  /**
   * Creates a `[getForm, setForm]` pair for sharing a form with descendants.
   *
   * Pass reusable form options to infer a specific form type, or pass the
   * `appFormOptions` function to accept any form from that hook. Each call
   * creates a separate context, even with the same options. Share the pair
   * between components.
   *
   * During initialization, call `setForm(form)` in the parent and `getForm()`
   * in a descendant. The setter returns the form. The getter reads from the
   * nearest ancestor that used this setter and throws if there is none.
   *
   * @typeParam TOptions - Library-managed. Do not specify explicitly.
   *
   * @example
   * ```ts
   * // In a shared module, create a context for the profile form.
   * const { formContext } = getFormHookHelpers()
   * export const profileOptions = appFormOptions({
   *   defaultValues: { name: '' },
   * })
   * export const [getProfileForm, setProfileForm] =
   *   formContext.create(profileOptions)
   *
   * // For a separate context that accepts any form from the hook,
   * // pass the options function itself.
   * export const [getAppForm, setAppForm] = formContext.create(appFormOptions)
   *
   * // In the parent component, provide the profile form.
   * const form = createAppForm(() => profileOptions)
   * setProfileForm(form)
   *
   * // In a descendant component, read the same form.
   * const profile = getProfileForm()
   * ```
   */
  create<TOptions extends AnyFormOptions | FormOptionsApi<unknown>>(
    options: TOptions,
  ): FormContext<TOptions>
}
