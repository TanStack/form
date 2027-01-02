import { mapResult } from '../utils.lib'
import { createOutput } from '../../validation/results/validationOutput.lib'
import { parseIssuesToErrorMap } from '../../validation/results/parseIssues.lib'
import type {
  StandardSchemaV1,
  StandardSchemaV1Issue,
} from '../../validation/results/standardSchema.public'
import type { ValidatorScope } from './validation.public'
import type {
  ValidationErrorMap,
  ValidationOutput,
} from '../../validation/results/results.public'
import type { Awaitable } from '../../types.public'

export function isStandardSchema(
  value: unknown,
): value is StandardSchemaV1<any, any> {
  return (
    ((typeof value === 'object' && value !== null) ||
      typeof value === 'function') &&
    '~standard' in value
  )
}

export function parseStandardSchema<TOutput>(
  schema: StandardSchemaV1<any, TOutput>,
  value: unknown,
  {
    scope,
    sanitizeIssues,
  }: { scope: ValidatorScope; sanitizeIssues?: boolean },
): Awaitable<
  | ValidationOutput<TOutput>
  | ValidationErrorMap<
      any,
      Array<StandardSchemaV1Issue>,
      Array<StandardSchemaV1Issue>
    >
  | ReadonlyArray<StandardSchemaV1Issue>
> {
  return mapResult(schema['~standard'].validate(value), (result) => {
    if (!result.issues) {
      return createOutput(result.value)
    }

    if (scope === 'field') {
      return result.issues
    }

    return parseIssuesToErrorMap(result.issues, value, { sanitizeIssues })
  })
}
