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
  VALIDATION_OUTPUT,
  createOutput,
  isValidationOutput,
} from '../validation/results/validationOutput.lib'
import { parseValidationResult } from '../validation/results/errors.lib'
import type { AnyFormOptions } from './formOptions.public'
import type {
  ServerSubmitFailure,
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

export function createServerSubmitImpl(
  options: AnyFormOptions,
  callback: (context: any, ...args: unknown[]) => unknown,
) {
  return async (value: unknown, ...args: unknown[]): Promise<Result> => {
    const collector = new ValidationResultCollector()
    const validators = options.validators
    const run = runServerValidators({
      validators,
      value,
      onDeferredResults: collector.collect,
    })
    collector.collect(run.syncResults)
    await run.pending
    const validationResults: Result['~tanstackForm']['validationResults'] =
      collector.getResults().map(({ instance, value: execution }) => ({
        source: instance.index,
        result: parseValidationResult(execution.result),
      }))
    const base = { '~tanstackForm': { validationResults } }
    const failure = (): any => ({ ...base, success: false })

    if (
      validationResults.some(({ result }) => result.self || result.subfields)
    ) {
      return failure()
    }

    const returned = await callback(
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

    if (result.self || result.subfields) {
      return failure()
    }

    const data = isValidationOutput(returned)
      ? returned[VALIDATION_OUTPUT]
      : undefined

    return {
      ...base,
      success: true,
      data,
    }
  }
}
