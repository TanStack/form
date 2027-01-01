import { batch } from '@tanstack/store'
import { definedOr } from '../utils.lib'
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
  batch(() => {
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

    // Perhaps a field kill is faster if it lazily checks the parent's kill state before doing work?
    // Needs testing sometime
    form._fieldRootNode._children.forEach((child) =>
      child._kill({ listenerEvent: 'reset' }),
    )

    form._atoms.meta.isDirty.set(false)
    form._atoms.meta.touchedFieldCount.set(0)

    form._fieldRootNode._clearErrors()
    form._atoms.meta.errorFields.set(() => new Set())

    form._atoms.meta.fieldValidationCount.set(0)
    form._atoms.meta.validationCount.set(0)

    form._atoms.values.set(() => definedOr(values, form.defaultValues))
  })

  form._formGroups.forEach((group) => group._notifyListener('reset'))
  form._notifyFormListener('reset', null)
}
