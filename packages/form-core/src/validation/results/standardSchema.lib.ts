import { isPromiseLike } from '../../utils.lib'
import { createErrorMap } from './createErrorMap.lib'
import { parseIssuesToErrorMap } from './parseIssues.lib'
import type {
  ParseResult,
  SchemaParsingContext,
  StandardSchemaV1,
  StandardSchemaV1Issue,
} from './standardSchema.public'
import type { CreateErrorMapFn } from './results.public'

export function createSchemaErrorMap<TValue>(
  issues: ReadonlyArray<StandardSchemaV1Issue>,
  value: TValue,
  options?: { sanitizeIssues?: boolean },
) {
  const createMap = createErrorMap as CreateErrorMapFn<TValue>
  return createMap(parseIssuesToErrorMap<TValue>(issues, value, options))
}

export function createSchemaParsingHelpers<TValue, TErrors>(
  value: TValue,
  mapIssues: (
    issues: ReadonlyArray<StandardSchemaV1Issue>,
    input: TValue,
  ) => TErrors,
): SchemaParsingContext<TValue, TErrors> {
  function parseResult<TOutput>(
    result: Awaited<
      ReturnType<StandardSchemaV1<TValue, TOutput>['~standard']['validate']>
    >,
    input: TValue,
  ): ParseResult<TOutput, TErrors> {
    return result.issues
      ? { success: false, errors: mapIssues(result.issues, input) }
      : { success: true, value: result.value }
  }

  return {
    parseWithSchema: (schema, customValue = value) => {
      const result = schema['~standard'].validate(customValue)
      if (isPromiseLike(result)) {
        throw new Error(
          'parseWithSchema received a promise-like schema result. Use parseWithSchemaAsync instead.',
        )
      }
      return parseResult(result, customValue)
    },
    parseWithSchemaAsync: async (schema, customValue = value) => {
      const result = await Promise.resolve(
        schema['~standard'].validate(customValue),
      )
      return parseResult(result, customValue)
    },
  }
}
