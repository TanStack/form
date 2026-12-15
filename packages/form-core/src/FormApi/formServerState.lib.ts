import { batch } from '@tanstack/store'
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
import type { AnyFormOptions } from './formOptions.public'
import type {
  ServerSubmitConfig,
  ServerSubmitOptions,
  ServerSubmitResult,
} from './formServerState.public'

import type { AnyInternalFormApi } from './FormApi.lib'
import type { SubmissionAttempt } from '../submissionAttempt.lib'

type Result = ServerSubmitResult<unknown, unknown>

export function isServerSubmitResult(value: unknown): value is Result {
  return typeof value === 'object' && value !== null && '~tanstackForm' in value
}

export function applyServerResults(
  form: AnyInternalFormApi,
  response: Result,
  submission?: SubmissionAttempt,
) {
  batch(() => {
    for (const { source, result } of response['~tanstackForm']
      .validationResults) {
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

export function createServerSubmitImpl(
  options: AnyFormOptions,
  {
    onSubmit,
    restoreValues = 'always',
  }: ServerSubmitConfig<unknown, unknown[], unknown[], any>,
) {
  function getValue(value: unknown, success: boolean, data: unknown) {
    if (typeof restoreValues === 'function') {
      return success
        ? restoreValues({ value, success, data })
        : restoreValues({ value, success })
    }
    if (restoreValues === 'always' || !success) return value
    return undefined
  }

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

    if (restore) {
      base.values = getValue(value, base.success, base.data)
    }

    return base as Result
  }
}
