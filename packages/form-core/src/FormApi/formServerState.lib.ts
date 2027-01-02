import { batch } from '@tanstack/store'
import { uuid } from '../utils.lib'
import { removeSourceErrors } from '../validation/errorStorage.lib'
import {
  applyParsedValidationResult,
  pruneErrorTargets,
} from '../validation/routedErrors.lib'
import { runServerValidators } from '../pipeline/validation/serverValidation.lib'
import { ValidationResultCollector } from '../pipeline/validation/resultCollection.lib'
import {
  createSubmitHelpers,
  isSubmitError,
  submitErrorSymbol,
} from '../submissionError.lib'
import {
  createOutput,
  isValidationOutput,
  validationOutputSymbol,
} from '../validation/results/validationOutput.lib'
import {
  isParsedErrorResult,
  parseValidationResult,
} from '../validation/results/errors.lib'
import { resetForm } from './formReset.lib'
import type { SubmitResetOptions } from './FormApi.public'
import type { AnyFormOptions } from './formOptions.public'
import type {
  ServerSubmitConfig,
  ServerSubmitOptions,
  ServerSubmitResult,
} from './formServerState.public'

import type { AnyInternalFormApi } from './FormApi.lib'
import type { SubmissionAttempt } from '../submissionAttempt.lib'

type Result = ServerSubmitResult<unknown, unknown, unknown>
type Payload = Result['~tanstackForm']
type PayloadValidationResults = Payload['validationResults']
type ServerSource = PayloadValidationResults[number]['source']

function applyServerPayload(
  form: AnyInternalFormApi,
  { reset, validationResults }: Payload,
  submission?: SubmissionAttempt,
) {
  if (reset) {
    resetForm({
      form,
      values: reset.values,
      options: reset,
      defaultValues: reset.defaultValues,
    })
    if (!reset.keepSubmission) return
    if (submission && !submission.canApplyValidationResults()) return
  }

  const returnedSources = cancelPendingValidators(form, validationResults)
  clearPreviousServerErrors(form, returnedSources)
  applyServerValidationResults(form, validationResults, submission)
}

function cancelPendingValidators(
  form: AnyInternalFormApi,
  validationResults: PayloadValidationResults,
) {
  const returnedSources = new Set<ServerSource>()
  for (const { source } of validationResults) {
    returnedSources.add(source)
    if (source !== 'onSubmit') {
      form._validatorInstances?.[source]?.cancelCurrentExecution?.()
    }
  }
  return returnedSources
}

function clearPreviousServerErrors(
  form: AnyInternalFormApi,
  returnedSources: ReadonlySet<ServerSource>,
) {
  // Validation can skip later validators and prevent onSubmit from running.
  if (!returnedSources.has('onSubmit')) {
    pruneErrorTargets(removeSourceErrors(form._onSubmitSource))
  }
  for (const validator of form._validatorInstances ?? []) {
    if (
      validator.lastAppliedEvent === 'server' &&
      !returnedSources.has(validator.index)
    ) {
      pruneErrorTargets(removeSourceErrors(validator))
    }
  }
}

function applyServerValidationResults(
  form: AnyInternalFormApi,
  validationResults: PayloadValidationResults,
  submission?: SubmissionAttempt,
) {
  for (const { source, result } of validationResults) {
    const target =
      source === 'onSubmit'
        ? form._onSubmitSource
        : form._validatorInstances?.[source]
    if (!target) continue

    applyParsedValidationResult({
      routingRoot: form._fieldRootNode,
      value: form._atoms.values.get(),
      source: target,
      result,
      sourceEvent: 'server',
      submission,
    })
  }
}

function combineResets(
  previous: Payload['reset'],
  values: unknown,
  options: SubmitResetOptions = {},
) {
  if (previous?.keepSubmission === false) {
    return previous
  }

  let keepSubmissionAttempts = options.keepSubmissionAttempts ?? false
  if (previous) {
    keepSubmissionAttempts &&= previous.keepSubmissionAttempts
  }

  const replaceDefaults = values !== undefined && !options.keepDefaultValues

  return {
    defaultValues: replaceDefaults ? values : previous?.defaultValues,
    values: replaceDefaults ? undefined : values,
    keepSubmission: !options.discardSubmission,
    keepSubmissionAttempts,
  }
}

export function createServerSubmitImpl(
  options: AnyFormOptions,
  {
    onSubmit,
    getValuesToRestore = (value) => value,
  }: ServerSubmitConfig<unknown, unknown[], unknown[], any>,
) {
  return async (
    { value, native }: ServerSubmitOptions<unknown>,
    ...args: unknown[]
  ): Promise<Result> => {
    const collector = new ValidationResultCollector()
    const validators = options.validators
    const run = runServerValidators({
      validators,
      value,
      onDeferredResults: collector.collect,
    })
    collector.collect(run.syncResults)
    await run.pending
    const validationResults: PayloadValidationResults = collector
      .getResults()
      .map(({ instance, value: execution }) => ({
        source: instance.index,
        result: parseValidationResult(execution.result),
      }))

    const base: {
      '~tanstackForm': Payload
      success: boolean
      data?: unknown
      values?: unknown
    } = {
      '~tanstackForm': { id: uuid(), validationResults },
      success: false,
    }

    const hasErrors = validationResults.some(({ result }) =>
      isParsedErrorResult(result),
    )
    if (!hasErrors) {
      const returned = await onSubmit(
        {
          value,
          validatorOutputs: collector.getOutputs(validators?.length ?? 0),
          ...createSubmitHelpers(value, { sanitizeIssues: true }),
          createOutput,
          reset(values, opts) {
            const payload = base['~tanstackForm']
            payload.reset = combineResets(payload.reset, values, opts)
          },
        },
        ...args,
      )

      const result = parseValidationResult(
        isSubmitError(returned) ? returned[submitErrorSymbol] : null,
      )

      validationResults.push({ source: 'onSubmit', result })

      if (!isParsedErrorResult(result)) {
        base.success = true
        base.data = isValidationOutput(returned)
          ? returned[validationOutputSymbol]
          : undefined
      }
    }

    if (native && !base['~tanstackForm'].reset) {
      base.values = getValuesToRestore(value)
    }

    return base as Result
  }
}

function applyNewServerResult({
  form,
  response,
  source,
  apply,
}: {
  form: AnyInternalFormApi
  response: Result
  source: 'serverState' | 'onSubmit'
  apply: (payload: Payload) => void
}) {
  const payload = response['~tanstackForm']
  const last = form._lastServerState
  if (source === 'serverState') {
    // A later submission can finish while renders still supply the same serverState.
    if (last.optionId === payload.id) return
    last.optionId = payload.id
  }
  if (last.appliedId === payload.id) return
  last.appliedId = payload.id
  batch(() => apply(payload))
}

export function restoreServerState(form: AnyInternalFormApi, response: Result) {
  applyNewServerResult({
    form,
    response,
    source: 'serverState',
    apply({ reset, validationResults }) {
      // Construction already applied the reset. Leave mount validation running.
      if (reset && !reset.keepSubmission) return
      applyServerValidationResults(form, validationResults)
    },
  })
}

export function applyServerStateUpdate(
  form: AnyInternalFormApi,
  response: Result,
) {
  applyNewServerResult({
    form,
    response,
    source: 'serverState',
    apply(payload) {
      form._submissionHandler.recordServerSubmission(response.success)
      applyServerPayload(form, payload)
    },
  })
}

export function applyServerSubmission(
  form: AnyInternalFormApi,
  response: Result,
  submission: SubmissionAttempt,
) {
  applyNewServerResult({
    form,
    response,
    source: 'onSubmit',
    apply(payload) {
      applyServerPayload(form, payload, submission)
    },
  })
}

export function isServerSubmitResult(value: unknown): value is Result {
  return typeof value === 'object' && value !== null && '~tanstackForm' in value
}
