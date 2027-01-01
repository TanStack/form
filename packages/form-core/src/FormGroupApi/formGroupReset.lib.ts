import { batch } from '@tanstack/store'
import { collectFieldSubtree } from '../FieldApi/fieldTraversal.lib'
import { replaceDefaultValues } from '../FormApi/formReset.lib'
import { getBy, setBy } from '../utils.lib'
import type { AnyInternalFieldApi } from '../FieldApi/FieldApi.lib'
import type { FormResetOptions } from '../FormApi/FormApi.public'
import type { AnyInternalFormGroupApi } from './FormGroupApi.lib'

export function resetFormGroup<TGroup extends AnyInternalFormGroupApi>(
  group: TGroup,
  values?: TGroup['value'],
  opts?: FormResetOptions,
): void {
  const { form } = group
  const previousValues = form.state.values
  const previousValue = group.value
  const nextValue =
    values === undefined ? getBy(form.defaultValues, group.name) : values
  const fields = collectFieldSubtree(group._groupField)
  batch(() => {
    if (values !== undefined && !opts?.keepDefaultValues) {
      replaceDefaultValues(
        form,
        setBy(form.defaultValues, group.name, () => values),
      )
    }
    group._resetSubmissionsAndListeners(opts)
    if (!Object.is(previousValue, nextValue)) {
      form._atoms.values.set((prev: unknown) =>
        setBy(prev, group.name, () => nextValue),
      )
      form._cancelFieldValidation(group.name)
    }
    for (const field of fields) {
      field._listenerInstances?.forEach((instance) => instance.resetRuntime())
      field._cancelValidation()
      field._validatorInstances?.forEach((instance) => instance.resetRuntime())
      resetGroupFieldMeta(group, field, previousValues)
    }
    group._clearRoutedErrors()
    group._validatorInstances?.forEach((instance) => instance.resetRuntime())
  })
  group._notifyListener('reset')
  for (const field of fields) {
    field._notifyListener({
      trigger: 'reset',
      seenFields: new WeakSet(),
      resetOwner: group,
    })
  }
}

function resetGroupFieldMeta(
  group: AnyInternalFormGroupApi,
  field: AnyInternalFieldApi,
  previousValues: unknown,
): void {
  // ArrayField subscribers can skip value changes at the same length.
  const arrayChanged =
    field._isMounted &&
    Array.isArray(field.value) &&
    field.value !== getBy(previousValues, field.name)
  const isTouched =
    field === group._groupField && group._submissionAttempts.get() > 0
  field._setMeta((prev) => {
    if (
      !arrayChanged &&
      prev.isTouched === isTouched &&
      !prev.isDirty &&
      !prev.isBlurred
    )
      return prev
    return {
      ...prev,
      isTouched,
      isDirty: false,
      isBlurred: false,
      _arrayVersion: arrayChanged ? prev._arrayVersion + 1 : prev._arrayVersion,
    }
  })
}
