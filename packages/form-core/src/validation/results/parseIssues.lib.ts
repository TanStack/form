import { isNil } from '../../utils.lib'
import type { StandardSchemaV1Issue } from './standardSchema.public'
import type { ValidationFieldMap } from './results.public'

function sanitizeSchemaPath(
  path: StandardSchemaV1Issue['path'],
): Array<string | number> | undefined {
  if (!path) return undefined

  const keys: Array<string | number> = []
  for (const segment of path) {
    if (isNil(segment)) return undefined
    const key = typeof segment === 'object' ? segment.key : segment
    if (typeof key !== 'string' && typeof key !== 'number') {
      return undefined
    }
    keys.push(key)
  }

  return keys
}

function sanitizeSchemaIssue(
  issue: StandardSchemaV1Issue,
): StandardSchemaV1Issue {
  const path = sanitizeSchemaPath(issue.path)
  return path === undefined
    ? { message: issue.message }
    : { message: issue.message, path }
}

export function parseIssuesToErrorMap<TFormData>(
  issues: ReadonlyArray<StandardSchemaV1Issue>,
  formValue: unknown,
  options?: { sanitizeIssues?: boolean },
) {
  const schema = new Map<string, Array<StandardSchemaV1Issue>>()
  const formLevel = [] as Array<StandardSchemaV1Issue>
  const sanitizeIssues = options?.sanitizeIssues ?? false

  for (const issue of issues) {
    const path = getPathFromIssue(issue, formValue)
    const normalizedIssue = sanitizeIssues ? sanitizeSchemaIssue(issue) : issue
    if (path === '') {
      formLevel.push(normalizedIssue)
    } else {
      schema.set(path, (schema.get(path) ?? []).concat(normalizedIssue))
    }
  }

  return {
    form: formLevel,
    fields: Object.fromEntries(schema) as ValidationFieldMap<
      TFormData,
      Array<StandardSchemaV1Issue>
    >,
  }
}

function getPathFromIssue(
  issue: StandardSchemaV1Issue,
  formValue: unknown,
): string {
  const issuePath = issue.path ?? []

  let currentFormValue = formValue
  let path = ''

  for (const pathSegment of issuePath) {
    if (isNil(pathSegment)) return ''

    const segment =
      typeof pathSegment === 'object' ? pathSegment.key : pathSegment

    // Keep issues with paths that cannot name a field on the form or group.
    if (typeof segment !== 'string' && typeof segment !== 'number') return ''
    if (segment === '') continue

    // Standard Schema doesn't specify if paths should use numbers or stringified numbers for array access.
    // However, if we follow the path it provides and encounter an array, then we can assume it's intended for array access.
    const segmentAsNumber = Number(segment)
    if (Array.isArray(currentFormValue) && !Number.isNaN(segmentAsNumber)) {
      path += `[${segmentAsNumber}]`
    } else {
      path += (path === '' ? '' : '.') + String(segment)
    }

    if (typeof currentFormValue === 'object' && currentFormValue !== null) {
      currentFormValue = currentFormValue[segment as never]
    } else {
      currentFormValue = undefined
    }
  }

  return path
}
