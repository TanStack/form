import { namespaceSymbol } from './fieldComponent.lib'
import {
  createFormContext,
  prepareFieldComponent,
  prepareFormComponent,
} from './helperFactories.lib'
import { FieldComponentSpecialization } from './fieldComponent.public'
import type {
  ComponentNamespace,
  ReactComponentTree,
} from '../componentMap.public'
import type { FieldComponentHelper } from './fieldComponent.public'
import type { FormComponentHelper } from './formComponent.public'
import type { FormContextHelper } from './formContext.public'

/**
 * Prepares reusable components for registration with `createFormHook`.
 *
 * Obtain these helpers from {@link getFormHookHelpers}.
 */
export interface FormHookHelpers {
  /**
   * Prepares components to receive a field prop through `fieldComponents`.
   */
  fieldComponent: FieldComponentHelper
  /**
   * Helpers for organizing the components you register with `createFormHook`.
   * Use `formHook.namespace()` to group components on the form or on a field.
   *
   * @example
   * ```tsx
   * const { formHook } = getFormHookHelpers()
   * const { useAppForm } = createFormHook({
   *   formComponents: {
   *     actions: formHook.namespace({ SubmitButton }),
   *   },
   *   fieldComponents: {
   *     inputs: formHook.namespace({ TextInput }),
   *   },
   * })
   *
   * // Render <form.actions.SubmitButton /> on the form.
   * // Render <field.inputs.TextInput /> inside a field.
   * ```
   */
  formHook: {
    /**
     * Groups components under a shared name. The key you use in
     * `formComponents` or `fieldComponents` becomes the namespace name.
     * Call `namespace()` at each level to nest groups.
     *
     * @typeParam TTree - Library-managed. Do not specify explicitly.
     *
     * @example
     * ```tsx
     * const { formHook } = getFormHookHelpers()
     * const { useAppForm } = createFormHook({
     *   fieldComponents: {
     *     inputs: formHook.namespace({
     *       date: formHook.namespace({ Picker, RangePicker }),
     *     }),
     *   },
     * })
     *
     * // Render <field.inputs.date.RangePicker /> inside a field.
     * ```
     */
    namespace<const TTree extends ReactComponentTree>(
      tree: TTree,
    ): ComponentNamespace<TTree>
  }
  formComponent: FormComponentHelper
  formContext: FormContextHelper
}

export function getFormHookHelpers(): FormHookHelpers {
  return {
    formHook: {
      namespace: (tree) => ({ ...tree, [namespaceSymbol]: true }),
    },
    formComponent: {
      create: prepareFormComponent as FormComponentHelper['create'],
    },
    formContext: { create: createFormContext },
    fieldComponent: {
      generic: FieldComponentSpecialization.generic,
      create: prepareFieldComponent as FieldComponentHelper['create'],
    },
  }
}
