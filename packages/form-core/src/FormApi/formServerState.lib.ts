import { batch } from '@tanstack/store'
import { resolveFormResetOptions } from '../utils.lib'
import { applyParsedValidationResult } from '../validation/routedErrors.lib'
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
import type { FormResetOptions } from './FormApi.public'
import type { AnyFormOptions } from './formOptions.public'
import type {
  ServerSubmitConfig,
  ServerSubmitOptions,
  ServerSubmitResult,
} from './formServerState.public'

import type { AnyInternalFormApi } from './FormApi.lib'
import type { SubmissionAttempt } from '../submissionAttempt.lib'

type Result = ServerSubmitResult<unknown, unknown, unknown>

export function isServerSubmitResult(value: unknown): value is Result {
  return typeof value === 'object' && value !== null && '~tanstackForm' in value
}

export function applyServerResults(
  form: AnyInternalFormApi,
  response: Result,
  submission?: SubmissionAttempt,
) {
  batch(() => {
    const { reset, validationResults } = response['~tanstackForm']
    // Native restoration already applied the reset during form creation.
    if (!submission && reset && !reset.keepSubmitStatus) return

    if (submission && reset) {
      form._reset(reset.values, reset.defaultValues, reset)
      if (!submission.canApplyValidationResults()) return
    }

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
        sourceEvent: submission ? 'submit' : 'server',
        submission,
      })
    }
  })
}

type Payload = Result['~tanstackForm']
type PayloadValidationResults = Payload['validationResults']

function combineResets(
  previous: Payload['reset'],
  values: unknown,
  opts: Required<FormResetOptions>,
) {
  const replaceDefaults = values !== undefined && opts.updateDefaultValues
  let { keepSubmitStatus, keepSubmissionAttempts } = opts

  if (previous) {
    // A later reset cannot restore a cleared attempt count or reattach a submission.
    keepSubmitStatus &&= previous.keepSubmitStatus
    keepSubmissionAttempts &&= previous.keepSubmissionAttempts
  }

  return {
    defaultValues: replaceDefaults ? values : previous?.defaultValues,
    values: replaceDefaults ? undefined : values,
    keepSubmitStatus,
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
    { value, restore }: ServerSubmitOptions<unknown>,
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
      '~tanstackForm': { validationResults },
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
          ...createSubmitHelpers(value),
          createOutput,
          reset(values, opts) {
            const payload = base['~tanstackForm']
            payload.reset = combineResets(
              payload.reset,
              values,
              resolveFormResetOptions(opts),
            )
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

    if (restore && !base['~tanstackForm'].reset) {
      base.values = getValuesToRestore(value)
    }

    return base as Result
  }
}
