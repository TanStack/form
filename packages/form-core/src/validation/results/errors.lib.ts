import { normalizeToArray } from '../../utils.lib'
import { isSuccessfulValidationResult } from './validationOutput.lib'
import type {
  FieldErrorTarget,
  FieldValidateResult,
  FormGroupValidateResult,
  FormValidationResult,
  FormattedValidationError,
  FormattedValidationResult,
  ValidationErrorInput,
  ValidationErrorMap,
  ValidationFailure,
  ValidationIssue,
  ValidationSuccess,
} from './results.public'

type ValidateResult =
  FormValidationResult<any> | FormGroupValidateResult<any> | FieldValidateResult

export function normalizeValidationError(
  value: ValidationErrorInput | ValidationFailure | null | undefined | void,
): Array<ValidationIssue> {
  return normalizeToArray(value).map((error) =>
    typeof error === 'string' ? { message: error } : error,
  )
}

export interface ParsedValidationResult {
  self: Array<ValidationIssue> | null
  subfields: Record<string, Array<ValidationIssue>> | null
}

/**
 * Checks whether a validation result is a routable form-style error map.
 *
 * Issue objects are excluded even though they are also object values.
 */
export function isValidationErrorMap(
  value: unknown,
): value is ValidationErrorMap<any, any, any> {
  if (typeof value !== 'object') return false
  if (value === null) return false
  if (Array.isArray(value)) return false
  if ('message' in value) return false
  if (!('fields' in value)) return false

  const fields = value.fields
  if (typeof fields !== 'object') return false
  if (fields === null) return false
  if (Array.isArray(fields)) return false
  return true
}

export function formatValidationResult<TFormData>(
  value: FormValidationResult<TFormData>,
): FormattedValidationResult<TFormData> {
  if (isSuccessfulValidationResult(value)) {
    return value
  }

  if (isValidationErrorMap(value)) {
    const normalizedSelf = normalizeValidationError(value.form)
    const subfields: Record<string, Array<ValidationIssue>> = {}

    for (const [fieldName, fieldError] of Object.entries<
      ValidationFailure | undefined
    >(value.fields)) {
      const normalizedFieldError = normalizeValidationError(fieldError)

      if (normalizedFieldError.length > 0) {
        // If some moron decided to use ['__proto__'] as path,
        // normal assignment would break. I don't think this is a hot path,
        // so I didn't check normal assignment vs. this as benchmark.
        Object.defineProperty(subfields, fieldName, {
          value: normalizedFieldError,
          enumerable: true,
          writable: true,
          configurable: true,
        })
      }
    }

    return { form: normalizedSelf, fields: subfields }
  }

  return normalizeValidationError(value)
}

/** Applies a validator's routing AFTER its error map has been inspected and edited. */
export function routeValidatorErrors<TFormData>(
  value: FormValidationResult<TFormData>,
  fieldErrorTarget: FieldErrorTarget = 'field',
): FormValidationResult<TFormData> {
  if (fieldErrorTarget === 'field' || !isValidationErrorMap(value)) {
    return value
  }

  const form = normalizeValidationError(value.form)
  for (const fieldError of Object.values<ValidationFailure | undefined>(
    value.fields,
  )) {
    form.push(...normalizeValidationError(fieldError))
  }

  return {
    form,
    fields: fieldErrorTarget === 'self' ? {} : value.fields,
  }
}

export function getValidationErrors<TFormData>(
  value: FormValidationResult<TFormData>,
): Array<FormattedValidationError<TFormData>> {
  return getParsedValidationErrors<TFormData>(parseValidationResult(value))
}

export function getParsedValidationErrors<TFormData>({
  self,
  subfields,
}: ParsedValidationResult): Array<FormattedValidationError<TFormData>> {
  if (subfields === null) return self ?? []
  return [{ form: self ?? [], fields: subfields }]
}

/** Splits formatted errors into errors for the owner and its subfields. */
export function parseValidationResult(
  value: ValidateResult,
): ParsedValidationResult {
  const formatted = formatValidationResult(value)
  if (isSuccessfulValidationResult(formatted)) {
    return { self: null, subfields: null }
  }

  const self = Array.isArray(formatted) ? formatted : formatted.form
  const isNonEmptyErrorMap =
    !Array.isArray(formatted) &&
    (self.length > 0 || Object.keys(formatted.fields).length > 0)

  return {
    self: self.length > 0 ? self : null,
    subfields: isNonEmptyErrorMap ? (formatted.fields as never) : null,
  }
}

/**
 * Checks whether a validation result contains an error that would be stored.
 */
export function isErrorResult<T extends ValidateResult>(
  value: T,
): value is Exclude<T, ValidationSuccess> {
  return isParsedErrorResult(parseValidationResult(value))
}

export function isParsedErrorResult({
  self,
  subfields,
}: ParsedValidationResult): boolean {
  return self !== null || subfields !== null
}
