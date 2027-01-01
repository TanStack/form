import { createAtom, shallow } from '@tanstack/store'
import { GroupFieldMethods } from '../FormApi/groupFieldMethods.lib'
import { getBy } from '../utils.lib'
import { transformFieldOptionsFieldNames } from '../FieldApi/fieldOptions.lib'
import type { AnyInternalFormApi } from '../FormApi/FormApi.lib'
import type { FieldGroupApi } from './FieldGroupApi.public'
import type { ReadonlyAtom } from '@tanstack/store'
import type { AnyFieldApiOptions } from '../FieldApi/FieldApi.lib'

export type InternalFieldGroupBindings = Record<string, string>

export interface InternalFieldGroupOptions {
  form: AnyInternalFormApi | InternalFieldGroupApi
  fieldNames: ReadonlyArray<string>
  getBindings: () => InternalFieldGroupBindings | undefined
}

interface ResolvedNameCacheEntry {
  binding: string
  name: string
}

function getRootSegmentEnd(name: string): number {
  const dotIndex = name.indexOf('.')
  const arrayIndex = name.indexOf('[')

  if (dotIndex === -1) return arrayIndex === -1 ? name.length : arrayIndex
  if (arrayIndex === -1) return dotIndex
  return Math.min(dotIndex, arrayIndex)
}

export class InternalFieldGroupApi
  extends GroupFieldMethods<any>
  implements FieldGroupApi<any>
{
  readonly store: ReadonlyAtom<Record<string, unknown>>
  readonly form: AnyInternalFormApi
  readonly fieldNames: ReadonlyArray<string>
  private readonly parent?: InternalFieldGroupApi
  private readonly getBindings: () => InternalFieldGroupBindings | undefined
  private readonly resolvedNameCache = new Map<string, ResolvedNameCacheEntry>()

  constructor(options: InternalFieldGroupOptions) {
    super()
    if (options.form instanceof InternalFieldGroupApi) {
      this.parent = options.form
      this.form = options.form.form
    } else {
      this.form = options.form
    }
    this.fieldNames = options.fieldNames
    this.getBindings = options.getBindings
    this.store = createAtom(
      () => {
        const nextValues: Record<string, unknown> = {}
        const formValues = this.form._atoms.values.get()

        for (const fieldName of this.fieldNames) {
          nextValues[fieldName] = getBy(
            formValues,
            this._resolveFieldName(fieldName),
          )
        }

        return nextValues
      },
      { compare: shallow },
    )
  }

  _resolveFieldName(fieldName: string): string {
    const parentFieldName = this.resolveLocalFieldName(fieldName)
    return this.parent
      ? this.parent._resolveFieldName(parentFieldName)
      : parentFieldName
  }

  private resolveLocalFieldName(fieldName: string): string {
    const bindings = this.getBindings()
    if (bindings === undefined) return fieldName

    const rootEnd = getRootSegmentEnd(fieldName)
    const rootName = fieldName.slice(0, rootEnd)
    const binding = bindings[rootName]

    if (binding === undefined) {
      throw new Error(
        `TanStack Form: Missing field group binding for "${rootName}".`,
      )
    }

    const cached = this.resolvedNameCache.get(fieldName)
    if (cached?.binding === binding) return cached.name

    const resolvedName = `${binding}${fieldName.slice(rootEnd)}`
    this.resolvedNameCache.set(fieldName, { binding, name: resolvedName })
    return resolvedName
  }

  _getFormFieldOptions<TOptions extends AnyFieldApiOptions>(
    options: TOptions,
    mergeOptions: (props: TOptions, overrides: Partial<TOptions>) => TOptions,
  ): AnyFieldApiOptions {
    const parentOptions = transformFieldOptionsFieldNames(
      options,
      (fieldName) => this.resolveLocalFieldName(fieldName),
      mergeOptions,
    )

    return this.parent
      ? this.parent._getFormFieldOptions(parentOptions, mergeOptions)
      : parentOptions
  }
}

export const fieldGroupHelperRuntime = {
  strict: () => null,
  loose: () => null,
}

export function defineFieldGroupFieldsRuntime<TFields>(
  fields: TFields,
): TFields {
  return fields
}
