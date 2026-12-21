import {
  createFormContext,
  fieldComponentFactory,
  prepareFormComponent,
} from './helperFactories.lib.js'
import type { FieldComponentHelper } from './fieldComponent.public.js'
import type { FormComponentHelper } from './formComponent.public.js'
import type { FormContextHelper } from './formContext.public.js'

/**
 * Prepares reusable components for registration with `createFormHook`.
 *
 * Obtain these helpers from {@link getFormHookHelpers}.
 */
export interface FormHookHelpers {
  /**
   * Prepares field components with value-type matching and optional field API
   * injection. Register the results in `createFormHook`'s `fieldComponents`.
   */
  fieldComponent: FieldComponentHelper
  /**
   * Prepares form components that receive the form API. Register the results
   * in `createFormHook`'s `formComponents`.
   */
  formComponent: FormComponentHelper
  /** Creates a typed form context: a getter and a setter. */
  formContext: FormContextHelper
}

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
