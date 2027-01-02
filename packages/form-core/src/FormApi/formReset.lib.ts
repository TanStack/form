import { definedOr, nameToFieldNodeSegments } from '../utils.lib'
import { visitAllFormFields } from '../FieldApi/fieldTraversal.lib'
import { withFieldEvents } from '../FieldApi/fieldEventPlan.lib'
import type { AnyInternalFieldApi } from '../FieldApi/FieldApi.lib'

import type { InternalFormApi } from './FormApi.lib'
import type { FormResetOptions } from './FormApi.public'

export function replaceDefaultValues<T>(
  form: InternalFormApi<T>,
  defaultValues: T,
): void {
  form._options = { ...form._options, defaultValues }
  form._defaultValueCache = null
  form._atoms.defaultValuesVersion.set((version) => version + 1)
}

export function resetForm<T>({
  form,
  values,
  options,
  defaultValues,
}: {
  form: InternalFormApi<T>
  values?: T
  options?: FormResetOptions
  defaultValues?: T
}) {
  withFieldEvents(form, (plan) =>
    plan.notifyFormReset(form, () => {
      const definitions: Array<ReturnType<typeof snapshotField>> = []
      visitAllFormFields(form._fieldRootNode, (field) => {
        if (
          field._fieldOptionsInitialized ||
          field._listenerInstances ||
          field._validatorInstances
        ) {
          definitions.push(snapshotField(field))
        }
      })
      if (defaultValues !== undefined) {
        replaceDefaultValues(form, defaultValues)
      }

      form._initialSubmitSuccessful = undefined
      form._submissionHandler.reset(options)
      form._formGroups.forEach((group) => group._resetSubmissionsAndListeners())

      form._cancelValidation()
      form._listenerInstances?.forEach((instance) => instance.resetRuntime())
      form._validatorInstances?.forEach((instance) => instance.resetRuntime())
      form._onSubmitSource.resetRuntime()

      form._defaultValueCache = null
      form._atoms.resetVersion.set((version) => version + 1)

      for (const child of form._fieldRootNode._children) {
        child._kill()
      }
      form._atoms.meta.isDirty.set(false)
      form._atoms.meta.touchedFieldCount.set(0)

      form._fieldRootNode._clearErrors()
      form._atoms.meta.errorFields.set(() => new Set())

      form._atoms.meta.fieldValidationCount.set(0)
      form._atoms.meta.validationCount.set(0)

      form._atoms.values.set(() => definedOr(values, form.defaultValues))
      const fields = []
      for (const { name, options: fieldOptions } of definitions) {
        if (removedIndex(form.state.values, name)) continue

        const field = form._getOrCreateFieldApi({ name }, 'internal')
        field._update(fieldOptions, 'internal')
        fields.push(field)
      }
      return fields
    }),
  )
}

// TODO yikes. I think we can do better.
function snapshotField(field: AnyInternalFieldApi) {
  return {
    name: field.name,
    options: {
      listeners: field._listenerInstances?.map(
        (instance) => instance.definition,
      ),
      validators: field._validatorInstances?.map(
        (instance) => instance.definition,
      ),
      errorVisibility: field._errorVisibility,
      errorBoundary: field._errorBoundary,
    },
  }
}

function removedIndex(values: any, name: string) {
  if (!name.includes('[')) return false
  for (const key of nameToFieldNodeSegments(name)) {
    if (
      typeof key === 'number' &&
      (!Array.isArray(values) || key >= values.length)
    )
      return true
    values = values?.[key]
  }
  return false
}
