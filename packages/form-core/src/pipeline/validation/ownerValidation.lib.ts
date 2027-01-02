import { batch } from '@tanstack/store'
import { liveOrigin } from '../../FieldApi/linkedFields.lib'
import { restoreServerState } from '../../FormApi/formServerState.lib'
import {
  createInitialFormState,
  getInitialFormValues,
} from '../../FormApi/initialFormState.lib'
import { validationSourceScopes } from '../../validation/errorStorage.lib'
import { startClientValidation } from './clientValidation.lib'
import {
  createFieldValidatorContext,
  createFormClientValidatorContext,
  createFormMountValidatorContext,
  createGroupValidatorContext,
} from './validationContext.lib'
import type { FieldTriggers } from '../../FieldApi/linkedFields.lib'
import type {
  ClientValidationOptions,
  ClientValidationRun,
} from './clientValidation.lib'
import type { ClientValidationTrigger } from './validation.public'
import type {
  AnyInternalFieldApi,
  InternalFieldValidatorInstance,
} from '../../FieldApi/FieldApi.lib'
import type {
  AnyInternalFormApi,
  InternalFormApi,
  InternalFormValidatorInstance,
} from '../../FormApi/FormApi.lib'
import type { InternalServerState } from '../../FormApi/formOptions.lib'
import type {
  AnyInternalFormGroupApi,
  InternalGroupValidatorInstance,
} from '../../FormGroupApi/FormGroupApi.lib'
import type { SubmissionAttempt } from '../../submissionAttempt.lib'
import type { FieldApiOverrideOptions } from '../../types.lib'
import type { Awaitable } from '../../types.public'
import type { ClientSideEvents } from '../events.public'
import type { ValidationRunTracker } from '../runTracker.lib'

export interface FieldValidationOptions {
  catchErrors: boolean
  onResult?: boolean
  submission?: SubmissionAttempt
  triggers?: FieldTriggers
  onRegister?: (
    run: ClientValidationRun<InternalFieldValidatorInstance>,
  ) => () => void
  _invalidateOnChange?: boolean
}

export interface FormValidationOptions extends FieldApiOverrideOptions {
  cleanupOrigins?: Set<AnyInternalFieldApi | null>
  catchErrors: boolean
  onResult?: boolean
  hasFailedBefore?: boolean
  submission?: SubmissionAttempt
}

interface FormMountValidationOptions<TFormData> {
  defaultValues: TFormData
  serverState?: InternalServerState<TFormData>
  validators: ReadonlyArray<InternalFormValidatorInstance> | null
  tracker: ValidationRunTracker
}

interface FormMountValidation<TFormData> {
  initialState: ReturnType<typeof createInitialFormState<TFormData>>
  complete: (form: InternalFormApi<TFormData>) => void
  cancel: () => void
}

export interface GroupValidationOptions {
  cleanupOrigins?: Set<AnyInternalFieldApi | null>
  triggers?: FieldTriggers
  catchErrors: boolean
  fieldApi?: AnyInternalFieldApi
  upstreamInvalid?: Awaitable<boolean>
  submission?: SubmissionAttempt
}

export function startFieldValidation(
  field: AnyInternalFieldApi,
  tracker: ValidationRunTracker | null,
  event: 'mount' | 'change' | 'blur' | 'submit',
  options: FieldValidationOptions,
): ClientValidationRun<InternalFieldValidatorInstance> | undefined {
  const submitMeta =
    event === 'submit' ? options.submission?.submitMeta : undefined
  const applyResults = options.onResult !== false
  const snapshot = options.submission?.fieldsToValidate.get(field)

  let validators: InternalFieldValidatorInstance[] | null = null
  if (snapshot) {
    validators = snapshot.validators
  } else if (!field._isKilled) {
    validators = field._validatorInstances
  }

  const invalidate =
    applyResults && event === 'change' && options._invalidateOnChange

  const runOptions: ClientValidationOptions<InternalFieldValidatorInstance> = {
    catchErrors: options.catchErrors,
    tracker,
    validators,
    event,
    triggers: options.triggers,
    onRegister: options.onRegister,
    submission: options.submission,
    createPredicateContext: () => ({
      event,
      scope: 'field',
      meta: submitMeta,
      fieldApi: field,
      formApi: field.form,
      value: snapshot ? snapshot.value : field.value,
    }),
    createContext: (signal) =>
      createFieldValidatorContext({
        event,
        submitMeta,
        signal,
        value: snapshot ? snapshot.value : field.value,
        fieldApi: field,
        formApi: field.form,
      }),
    onPending: () => {
      field._setValidationCount((count) => count + 1)
      return () => field._setValidationCount((count) => Math.max(0, count - 1))
    },
  }

  if (invalidate) {
    runOptions.onSelected = (selected) => {
      return field._clearStaleErrors((instance) => !selected.has(instance))
    }
    runOptions.onSkip = (skipped) => {
      return field._clearStaleErrors((instance) => instance === skipped)
    }
  }

  if (applyResults) {
    runOptions.applyResult = (result) => {
      return field._processValidationResult(result, event)
    }
  }

  return startClientValidation(runOptions)
}

export function startFormMountValidation<TFormData>(
  options: FormMountValidationOptions<TFormData>,
): FormMountValidation<TFormData> {
  const value = getInitialFormValues(options.defaultValues, options.serverState)
  let form: InternalFormApi<TFormData> | undefined
  let hasPendingMount = false
  let run: ClientValidationRun<InternalFormValidatorInstance> | undefined
  if (options.validators) {
    run = startClientValidation({
      catchErrors: true,
      tracker: options.tracker,
      validators: options.validators,
      event: 'mount',
      createPredicateContext: () => ({ value }),
      createContext: () => createFormMountValidatorContext({ value }),
      applyResult: (result) => {
        // Initial results are merged before any field targets exist.
        form?._applyValidationResult({
          sourceOrIndex: result.instance,
          result: result.value.result,
          sourceEvent: 'mount',
        })
      },
      onPending: () => {
        hasPendingMount = true
        return () => {
          hasPendingMount = false
          form?._setValidationCount((count) => Math.max(0, count - 1))
        }
      },
    })
  }

  try {
    const initialState = createInitialFormState({
      values: value,
      defaultValues: options.defaultValues,
      serverState: options.serverState,
      mountResults: run?.syncResults,
      hasPendingMount,
    })

    return {
      initialState,
      complete: (initializedForm) => {
        form = initializedForm
        try {
          batch(() => {
            if (options.serverState) {
              restoreServerState(initializedForm, options.serverState)
            }
            for (const mountState of initialState.mountResults) {
              const { instance, value: execution } = mountState

              initializedForm._applyValidationResult({
                sourceOrIndex: instance.index,
                result: execution.result,
                sourceEvent: 'mount',
              })
            }
          })
        } catch (error) {
          run?.cancel()
          throw error
        }
      },
      cancel: () => run?.cancel(),
    }
  } catch (error) {
    run?.cancel()
    throw error
  }
}

export function startFormValidation(
  form: AnyInternalFormApi,
  tracker: ValidationRunTracker,
  event: ClientSideEvents,
  options: FormValidationOptions,
): ClientValidationRun<InternalFormValidatorInstance> | undefined {
  const submitMeta =
    event === 'submit' ? options.submission?.submitMeta : undefined
  const applyResults = options.onResult !== false
  const invalidate = event === 'change' && applyResults
  const runOptions: ClientValidationOptions<InternalFormValidatorInstance> = {
    catchErrors: options.catchErrors,
    tracker,
    validators: options.submission
      ? (options.submission
          .validators as Array<InternalFormValidatorInstance> | null)
      : form._validatorInstances,
    event,
    upstreamInvalid: options.hasFailedBefore,
    submission: options.submission,
    createPredicateContext: () => ({
      event,
      scope: 'form',
      meta: submitMeta,
      formApi: form,
      fieldApi: liveOrigin(options.fieldApiOverride),
      value: options.submission
        ? options.submission.value
        : form._atoms.values.get(),
    }),
    createContext: (signal) =>
      createFormClientValidatorContext({
        event,
        submitMeta,
        value: options.submission
          ? options.submission.value
          : form._atoms.values.get(),
        signal,
        formApi: form,
        fieldApi: liveOrigin(options.fieldApiOverride),
      }),
    onPending: () => {
      form._setValidationCount((count) => count + 1)
      return () => form._setValidationCount((count) => Math.max(0, count - 1))
    },
  }

  if (invalidate) {
    runOptions.onSelected = (selected) => {
      clearChangedErrors(
        form,
        options.cleanupOrigins,
        options.fieldApiOverride ?? null,
        (source) => {
          return (
            source.scope === validationSourceScopes.form &&
            !selected.has(source)
          )
        },
      )
    }
    runOptions.onSkip = (instance) =>
      clearChangedErrors(
        form,
        options.cleanupOrigins,
        options.fieldApiOverride ?? null,
        (source) => source === instance,
      )
  }

  if (applyResults) {
    runOptions.applyResult = (result) =>
      form._applyValidationResult({
        sourceOrIndex: result.instance,
        result: result.value.result,
        sourceEvent: event,
      })
  }

  return startClientValidation(runOptions)
}

export function startGroupValidation(
  group: AnyInternalFormGroupApi,
  tracker: ValidationRunTracker,
  event: ClientValidationTrigger | 'mount',
  options: GroupValidationOptions,
): ClientValidationRun<InternalGroupValidatorInstance> | undefined {
  const submitMeta =
    event === 'submit' ? options.submission?.submitMeta : undefined
  const groupField = group._groupField
  const invalidate =
    event === 'change' &&
    (!options.triggers || options.triggers.sourceField !== undefined)
  const runOptions: ClientValidationOptions<InternalGroupValidatorInstance> = {
    catchErrors: options.catchErrors,
    triggers: options.triggers,
    tracker,
    validators: options.submission
      ? (options.submission
          .validators as Array<InternalGroupValidatorInstance> | null)
      : group._validatorInstances,
    event,
    upstreamInvalid: options.upstreamInvalid,
    submission: options.submission,
    createPredicateContext: (origin) => ({
      event,
      scope: 'group',
      meta: submitMeta,
      formApi: group.form,
      fieldApi: liveOrigin(origin ?? options.fieldApi),
      groupApi: group,
      value: options.submission ? options.submission.value : group.value,
    }),
    createContext: (signal, origin) =>
      createGroupValidatorContext({
        event,
        submitMeta,
        formApi: group.form,
        groupApi: group,
        fieldApi: liveOrigin(origin ?? options.fieldApi),
        value: options.submission ? options.submission.value : group.value,
        signal,
      }),
    applyResult: (result) => group._processValidationResult(result, event),
    onPending: () => {
      groupField._setValidationCount((count) => count + 1)
      return () =>
        groupField._setValidationCount((count) => Math.max(0, count - 1))
    },
  }

  if (invalidate) {
    runOptions.onSelected = (selected) =>
      clearChangedErrors(
        group.form,
        options.cleanupOrigins,
        options.fieldApi ?? groupField,
        (source) =>
          source.scope === validationSourceScopes.group &&
          source.owner === group &&
          !selected.has(source),
      )

    if (options.fieldApi) {
      runOptions.onSkip = (instance) =>
        clearChangedErrors(
          group.form,
          options.cleanupOrigins,
          options.fieldApi!,
          (source) => source === instance,
        )
    }
  }

  return startClientValidation(runOptions)
}

function clearChangedErrors(
  form: AnyInternalFormApi,
  cleanupOrigins: Set<AnyInternalFieldApi | null> | undefined,
  origin: AnyInternalFieldApi | null,
  filter: Parameters<AnyInternalFormApi['_clearStaleErrors']>[2],
) {
  if (cleanupOrigins) {
    for (const field of cleanupOrigins) {
      form._clearStaleErrors(field, true, filter)
    }
  } else {
    form._clearStaleErrors(origin, true, filter)
  }
}
