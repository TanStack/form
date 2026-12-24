import {
  createFormContext,
  fieldComponentFactory,
  prepareFormComponent,
} from './helperFactories.lib.js'
import type { FieldComponentHelper } from './fieldComponent.public.js'
import type { FormComponentHelper } from './formComponent.public.js'
import type { FormContextHelper } from './formContext.public.js'

/**
 * Helpers for preparing Svelte components for `createFormHook` and sharing
 * forms through Svelte context.
 *
 * Use {@link getFormHookHelpers} to access these helpers.
 */
export interface FormHookHelpers {
  /**
   * Prepares components for registration in `createFormHook`'s `fieldComponents`.
   *
   * Use `strict()` for an exact value type match or `loose()` when the component
   * can accept narrower field types. Set `replaceProperty` to pass the current
   * field to a component prop.
   */
  fieldComponent: FieldComponentHelper
  /**
   * Prepares components for registration in `createFormHook`'s `formComponents`.
   *
   * Use `create()` to select the prop that receives the current form.
   */
  formComponent: FormComponentHelper
  /**
   * Creates a typed Svelte context for sharing a form with descendants.
   *
   * `create()` returns a getter and a setter for the form.
   */
  formContext: FormContextHelper
}

/**
 * Returns helpers for preparing reusable Svelte components and sharing
 * forms with descendants.
 *
 * Use `formComponent` or `fieldComponent` to supply the current form or field
 * to the prop named by `replaceProperty`. Omit that prop when you render the
 * component. Register a component directly to keep all its props.
 *
 * Registered form components provide the form to prepared components
 * inside them. Use `formContext` to share a form with other descendants
 * through a separate Svelte context.
 *
 * @example
 * ```ts
 * const { fieldComponent, formComponent } = getFormHookHelpers()
 *
 * // Supply the current form to Summary's form prop.
 * const Summary = formComponent.create({
 *   component: SummaryComponent,
 *   replaceProperty: 'form',
 * })
 *
 * // Expose TextField only on fields whose value type matches exactly.
 * const TextField = fieldComponent.strict()({
 *   component: TextInput,
 *   replaceProperty: 'field',
 * })
 *
 * // Register Counter directly so callers supply all its props.
 * const { createAppForm } = createFormHook({
 *   formComponents: { Summary, Counter },
 *   fieldComponents: { inputs: { TextField } },
 * })
 * ```
 */
export function getFormHookHelpers(): FormHookHelpers {
  return {
    formComponent: { create: prepareFormComponent as never },
    formContext: { create: createFormContext as never },
    fieldComponent: {
      loose: fieldComponentFactory,
      strict: fieldComponentFactory,
    } as FieldComponentHelper,
  }
}
