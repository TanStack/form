import { createErrorMap } from './validation/results/createErrorMap.lib'
import {
  createSchemaErrorMap,
  createSchemaParsingHelpers,
} from './validation/results/standardSchema.lib'
import type {
  CreatedSubmitErrorMap,
  OnSubmitError,
} from './FormApi/formSubmit.public'
import type { FormValidationFailure } from './validation/results/results.public'

export const submitErrorSymbol = Symbol('Submit error')

export function isSubmitError<TFormData>(
  value: unknown,
): value is OnSubmitError<FormValidationFailure<TFormData>> {
  return (
    typeof value === 'object' && value !== null && submitErrorSymbol in value
  )
}

function createValidationError<TError extends FormValidationFailure<any>>(
  error: TError,
): OnSubmitError<TError> {
  return { [submitErrorSymbol]: error }
}

function withSubmitError<TFunction extends (...args: any) => unknown>(
  callback: TFunction,
): any {
  return (...args: any[]) => {
    const obj = callback(...args)
    Object.defineProperty(obj, submitErrorSymbol, { value: obj })
    return obj
  }
}

export function createSubmitHelpers<TValue>(
  value: TValue,
  { sanitizeIssues = false }: { sanitizeIssues?: boolean } = {},
) {
  return {
    createValidationError,
    createErrorMap: withSubmitError(createErrorMap),
    ...createSchemaParsingHelpers<TValue, CreatedSubmitErrorMap<TValue>>(
      value,
      withSubmitError((issues, input) =>
        createSchemaErrorMap(issues, input, { sanitizeIssues }),
      ),
    ),
  }
}
