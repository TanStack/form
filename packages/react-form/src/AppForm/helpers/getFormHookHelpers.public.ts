import { fieldNamespaceSymbol } from './fieldComponent.lib'
import {
  createFormContext,
  prepareFieldComponent,
  prepareFormComponent,
} from './helperFactories.lib'
import { FieldComponentSpecialization } from './fieldComponent.public'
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
  formComponent: FormComponentHelper
  formContext: FormContextHelper
}

export function getFormHookHelpers(): FormHookHelpers {
  return {
    formComponent: { create: prepareFormComponent },
    formContext: { create: createFormContext },
    fieldComponent: {
      generic: FieldComponentSpecialization.generic,
      create: prepareFieldComponent,
      namespace: (tree) => ({ [fieldNamespaceSymbol]: tree }),
    } as FieldComponentHelper,
  }
}
