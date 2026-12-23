import type { ValidationOutput, ValidationSuccess } from './results.public'

export const validationOutputSymbol = Symbol('Validation output')

export function createOutput<TOutput>(
  value: TOutput,
): ValidationOutput<TOutput> {
  return { [validationOutputSymbol]: value }
}

export function isValidationOutput(
  value: unknown,
): value is ValidationOutput<unknown> {
  return (
    typeof value === 'object' &&
    value !== null &&
    validationOutputSymbol in value
  )
}

export function isSuccessfulValidationResult(
  value: unknown,
): value is ValidationSuccess {
  return (
    value === null ||
    value === undefined ||
    value === false ||
    isValidationOutput(value)
  )
}
