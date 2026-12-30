import { createAtom, shallow } from '@tanstack/store'
import {
  getFieldTouchState,
  hasFieldMetaErrors,
} from '../FieldApi/fieldState.lib'
import { getBy } from '../utils.lib'
import type {
  AnyInternalFormGroupApi,
  InternalFormGroupApi,
} from './FormGroupApi.lib'
import type { FormGroupState } from './FormGroupApi.public'
import type { FormStateOverrides } from '../FormApi/formState.lib'
import type { DeepKeys, DeepValue } from '../deep-keys.public'
import type { FormGroupValidators } from '../pipeline/validation/validation.public'
import type { ValidationErrorStoreState } from '../validation/errorStorage.lib'
import type { ValidationIssue } from '../validation/results/results.public'
import type {
  ScopedErrorTypes,
  ToFormGroupErrorTypes,
} from '../validation/state.public'

export function createFormGroupStateAtom<
  TFormData,
  TGroupName extends DeepKeys<TFormData>,
  TGroupValue extends DeepValue<TFormData, TGroupName>,
  TGroupValidators extends FormGroupValidators<TGroupValue, any>,
  TFormError extends ScopedErrorTypes,
  TSubmitReturn,
>(
  group: InternalFormGroupApi<
    TFormData,
    TGroupName,
    TGroupValue,
    TGroupValidators,
    TFormError,
    TSubmitReturn,
    any
  >,
) {
  let cachedErrorMap: ValidationErrorStoreState | undefined
  let cachedGroupErrors: Array<ValidationIssue> = []
  return createAtom<
    FormGroupState<
      TGroupValue,
      ToFormGroupErrorTypes<TGroupValidators, TSubmitReturn>
    >
  >(
    () => {
      void group._groupFieldVersion.get()

      const groupField = group._groupField
      const { value, meta } = groupField.store.get()
      const errorMap = groupField._errorStore.atom.get()
      if (cachedErrorMap !== errorMap) {
        cachedErrorMap = errorMap
        cachedGroupErrors =
          group._validatorInstances?.flatMap(
            (source) => errorMap?.get(source) ?? [],
          ) ?? []
        cachedGroupErrors.push(...(errorMap?.get(group._onSubmitSource) ?? []))
      }
      const groupErrors = cachedGroupErrors as Array<
        ToFormGroupErrorTypes<TGroupValidators, TSubmitReturn>['selfError']
      >
      const { isInvalid } = meta.original

      return {
        values: value,
        meta,
        errors: groupErrors,
        isTouched: meta.isTouched,
        isDirty: meta.isDirty,
        isPristine: meta.isPristine,
        isValid: !isInvalid,
        isInvalid,
        canSubmit: !group._isSubmitting.get() && !isInvalid,
        isSubmitting: group._isSubmitting.get(),
        isSubmitted: group._isSubmitted.get(),
        isSubmitSuccessful: group._isSubmitSuccessful.get(),
        isValidating: meta.isValidating,
        submissionAttempts: group._submissionAttempts.get(),
      }
    },
    { compare: shallow },
  )
}

export function getFormGroupStateOverrides(
  group: AnyInternalFormGroupApi,
): FormStateOverrides {
  return {
    isTouched: () => {
      const meta = group._groupField._getBaseMeta()
      return getFieldTouchState(meta, group._groupField).isTouched
    },
    isDirty: () => {
      const meta = group._groupField._getBaseMeta()
      return meta.isDirty || meta.childMetaCounts.dirty > 0
    },
    isPristine: () => {
      const meta = group._groupField._getBaseMeta()
      return !meta.isDirty && meta.childMetaCounts.dirty === 0
    },
    isDefaultValue: () => {
      const value = getBy(group.form._atoms.values.get(), group.name)
      return group._groupField._getIsDefaultValue(value)
    },
    isValid: () => {
      return !hasFieldMetaErrors(
        group._groupField._getBaseMeta(),
        group._groupField._errorStore.hasErrors,
      )
    },
    isInvalid: () => {
      return hasFieldMetaErrors(
        group._groupField._getBaseMeta(),
        group._groupField._errorStore.hasErrors,
      )
    },
    canSubmit: () => {
      return (
        !group._isSubmitting.get() &&
        !hasFieldMetaErrors(
          group._groupField._getBaseMeta(),
          group._groupField._errorStore.hasErrors,
        )
      )
    },
    isSubmitting: () => group._isSubmitting.get(),
    isSubmitted: () => group._isSubmitted.get(),
    isSubmitSuccessful: () => group._isSubmitSuccessful.get(),
    isValidating: () => {
      const meta = group._groupField._getBaseMeta()
      return meta.isValidating || meta.childMetaCounts.validating > 0
    },
    submissionAttempts: () => group._submissionAttempts.get(),
  }
}
