import { createAtom } from '@tanstack/store'
import { resolveDefaultOptions } from '../defaultOptions.lib'
import { definedOr, uuid } from '../utils.lib'
import { InternalRootFieldApi } from '../FieldApi/RootFieldApi.lib'
import { startFormMountValidation } from '../pipeline/validation/ownerValidation.lib'
import { createFormSubmissionHandler } from '../submissionHandler.lib'
import { OnSubmitErrorSource } from '../validation/errorStorage.lib'
import {
  compareFormStateSnapshots,
  getFormStateSnapshot,
} from './formState.lib'
import type { AnyInternalFieldApi } from '../FieldApi/FieldApi.lib'
import type { FormAtoms, FormMetaAtoms, InternalFormApi } from './FormApi.lib'
import type { FormOptionsOfType, InternalFormOptions } from './formOptions.lib'
import type { InitialFormMeta } from './initialFormState.lib'
import type { SubmissionStateAtoms } from '../submissionHandler.lib'

function createInitialFormMetaAtoms(
  meta: InitialFormMeta,
  submission: SubmissionStateAtoms,
): FormMetaAtoms {
  return {
    isDirty: createAtom(meta.isDirty),
    touchedFieldCount: createAtom(meta.touchedFieldCount),
    errorFields: createAtom(new Set<AnyInternalFieldApi>()),
    fieldValidationCount: createAtom(meta.fieldValidationCount),
    validationCount: createAtom(meta.validationCount),
    ...submission,
  }
}

export function initializeForm<TFormData>(
  form: InternalFormApi<TFormData>,
  options: FormOptionsOfType<TFormData>,
) {
  const resolved = resolveDefaultOptions(options, form._defaultOptions?.forms)
  const { serverState } = resolved
  const resetDefaults = serverState?.['~tanstackForm'].reset?.defaultValues
  const initialOptions: InternalFormOptions<TFormData> = {
    ...resolved,
    // Restore a native submission once, even if the adapter remounts the form.
    serverState: undefined,
    defaultValues: definedOr(resetDefaults, resolved.defaultValues),
    formId: resolved.formId ?? uuid(),
  }
  form._updateInstances(initialOptions)
  const mountValidation = startFormMountValidation({
    defaultValues: initialOptions.defaultValues,
    serverState,
    validators: form._validatorInstances,
    tracker: form._validationRuns,
  })

  try {
    const initialState = mountValidation.initialState
    const submissionHandler = createFormSubmissionHandler(
      form,
      initialState.meta.submissionAttempts,
      initialState.meta.isSubmitSuccessful,
    )
    const atoms: FormAtoms<TFormData> = {
      values: createAtom(initialState.values),
      meta: createInitialFormMetaAtoms(
        initialState.meta,
        submissionHandler.atoms,
      ),
      resetVersion: createAtom(initialState.resetVersion),
      defaultValuesVersion: createAtom(initialState.defaultValuesVersion),
    }
    const fieldRootNode = new InternalRootFieldApi(form)
    const onSubmitSource = new OnSubmitErrorSource()
    // The constructor assigns these objects before the state atom is read.
    const atom = createAtom(() => getFormStateSnapshot(form), {
      compare: compareFormStateSnapshots,
    })

    return {
      options: initialOptions,
      // Compare later option updates against the defaults supplied by the app.
      lastUpdateDefaultValues: resolved.defaultValues,
      atoms,
      atom,
      fieldRootNode,
      onSubmitSource,
      submissionHandler,
      initialSubmitSuccessful: initialState.meta.isSubmitSuccessful,
      complete: () => mountValidation.complete(form),
    }
  } catch (error) {
    mountValidation.cancel()
    throw error
  }
}
