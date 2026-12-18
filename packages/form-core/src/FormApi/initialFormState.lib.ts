import { definedOr } from '../utils.lib'
import type { InternalServerState } from './formOptions.lib'
import type { FormValidationResult } from '../validation/results/results.public'

export interface InitialFormMeta {
  isDirty: boolean
  touchedFieldCount: number
  fieldValidationCount: number
  validationCount: number
  isSubmitting: boolean
  isSubmitSuccessful: boolean | undefined
  submissionAttempts: number
}

export interface InitialFormStateOptions<TFormData> {
  /** The initial value snapshot already supplied to mount validation. */
  values: TFormData
  defaultValues: NoInfer<TFormData>
  serverState?: InternalServerState<TFormData>
  /** Only the mount run's initial syncResults batch belongs here. */
  mountResults?: ReadonlyArray<{
    instance: { index: number }
    value: { result: FormValidationResult<TFormData> }
  }>
  hasPendingMount?: boolean
}

/** Selects the value snapshot before mount validation starts. */
export function getInitialFormValues<TFormData>(
  defaultValues: TFormData,
  serverState?: InternalServerState<TFormData>,
): TFormData {
  const reset = serverState?.['~tanstackForm'].reset
  if (reset) return definedOr(reset.values, defaultValues)
  return definedOr(serverState?.values, defaultValues)
}

/** Builds scalar atom seeds and unprocessed results for later runtime binding. */
export function createInitialFormState<TFormData>({
  values,
  defaultValues,
  serverState,
  mountResults = [],
  hasPendingMount = false,
}: InitialFormStateOptions<TFormData>) {
  const { keepSubmitStatus = true, keepSubmissionAttempts = true } =
    serverState?.['~tanstackForm'].reset ?? {}
  const meta: InitialFormMeta = {
    isDirty: false,
    touchedFieldCount: 0,
    fieldValidationCount: 0,
    validationCount: hasPendingMount ? 1 : 0,
    isSubmitting: false,
    isSubmitSuccessful: keepSubmitStatus ? serverState?.success : undefined,
    submissionAttempts: serverState && keepSubmissionAttempts ? 1 : 0,
  }

  return {
    values,
    defaultValues,
    meta,
    resetVersion: 0,
    defaultValuesVersion: 0,
    mountResults,
  }
}
