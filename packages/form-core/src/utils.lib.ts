// type
import type {
  InternalFieldUpdateOptions,
  ResolvedInternalFieldUpdateOptions,
} from './types.lib'
import type { ReadonlyOneOrMany, Updater } from './types.public'
import type { AnyInternalFormApi } from './FormApi/FormApi.lib'
import type { AnyInternalFieldApi } from './FieldApi/FieldApi.lib'

export type NameSegment = string | number
export type NameSegments = Array<NameSegment>

/**
 * Convert a name into an array of segments.
 *
 * If it already is an array, it will create a shallow copy.
 */
export function nameToFieldNodeSegments(
  nameOrSegments: string | NameSegments,
): NameSegments {
  if (typeof nameOrSegments !== 'string') return nameOrSegments.slice()

  const result: NameSegments = []
  let start = 0

  for (let i = 0; i < nameOrSegments.length; i++) {
    switch (nameOrSegments.charCodeAt(i)) {
      case 0x2e: // '.'
      case 0x5b: // '['
        if (i > start) {
          result.push(nameOrSegments.slice(start, i))
        }
        start = i + 1
        break
      case 0x5d: // ']'
        if (i > start) {
          result.push(parseInt(nameOrSegments.slice(start, i), 10))
        }
        start = i + 1
        break
    }
  }
  if (start < nameOrSegments.length) {
    result.push(nameOrSegments.slice(start))
  }

  return result
}

export function canonicalFieldName(name: string | NameSegments): string {
  return nameToFieldNodeSegments(name)
    .map((segment, index) =>
      typeof segment === 'number'
        ? `[${segment}]`
        : `${index === 0 ? '' : '.'}${segment}`,
    )
    .join('')
}

/**
 * `value === undefined ? fallback : value`
 *
 * For cases where `null` must be preserved. If it doesn't matter, use `??`.
 */
export function definedOr<TValue>(
  value: TValue | undefined,
  fallback: TValue,
): TValue {
  return value === undefined ? fallback : value
}

export function resolveFieldUpdateOptions(
  options: InternalFieldUpdateOptions | undefined,
  event: 'change' | 'blur' | 'submit' | 'noEvent',
): ResolvedInternalFieldUpdateOptions {
  return {
    causeValidation: options?.causeValidation ?? true,
    markAsBlurred: options?.markAsBlurred ?? event === 'blur',
    markAsDirty: options?.markAsDirty ?? event === 'change',
    markAsTouched:
      options?.markAsTouched ?? (event === 'change' || event === 'submit'),
    fieldApiOverride: options?.fieldApiOverride ?? null,
    notifyParentFields: options?.notifyParentFields ?? true,
  }
}

export function getTargetField(
  formApi: AnyInternalFormApi,
  fieldName: string,
  options: ResolvedInternalFieldUpdateOptions,
): AnyInternalFieldApi {
  return (
    options.fieldApiOverride ??
    formApi._getOrCreateFieldApi({ name: fieldName }, 'internal')
  )
}

/*
/ credit is due to https://github.com/lukeed/uuid for this code, with current npm
/ attacks we didn't feel comfortable installing directly from npm. But big appreciation
/ from the TanStack Form team <3.
*/

let IDX = 256
const HEX: Array<string> = []
let BUFFER: Array<number> | undefined

while (IDX--) {
  HEX[IDX] = (IDX + 256).toString(16).substring(1)
}

export function uuid(): string {
  let i = 0
  let num: number
  let out = ''

  if (!BUFFER || IDX + 16 > 256) {
    BUFFER = new Array<number>(256)
    i = 256
    while (i--) {
      BUFFER[i] = (256 * Math.random()) | 0
    }
    i = 0
    IDX = 0
  }

  for (; i < 16; i++) {
    num = BUFFER[IDX + i] as number
    if (i === 6) {
      out += HEX[(num & 15) | 64]
    } else if (i === 8) {
      out += HEX[(num & 63) | 128]
    } else {
      out += HEX[num]
    }

    if (i & 1 && i > 1 && i < 11) {
      out += '-'
    }
  }

  IDX++
  return out
}

export function isNotNil<T>(input: T): input is NonNullable<T> {
  return input !== null && input !== undefined
}
export function isNil<T>(input: T): input is Extract<T, undefined | null> {
  return !isNotNil(input)
}

/**
 * Get a value from an object using a path, including dot notation.
 * @private
 */
export function getBy(obj: unknown, path: string | Array<string>): any {
  const pathObj = nameToFieldNodeSegments(path)

  return pathObj.reduce((current: any, pathPart) => current?.[pathPart], obj)
}

/**
 * Set a value on an object using a path, including dot notation.
 * @private
 */
export function setBy(obj: any, _path: any, updater: Updater<any>) {
  const path = nameToFieldNodeSegments(_path)

  function doSet(parent?: any): any {
    if (!path.length) {
      return callUpdater(updater, parent)
    }

    const key = path.shift()

    if (
      typeof key === 'string' ||
      (typeof key === 'number' && !Array.isArray(parent))
    ) {
      if (typeof parent === 'object') {
        if (parent === null) {
          parent = {}
        }
        return {
          ...parent,
          [key]: doSet(parent[key]),
        }
      }
      return {
        [key]: doSet(),
      }
    }

    if (Array.isArray(parent) && typeof key === 'number') {
      const prefix = parent.slice(0, key)
      return [
        ...(prefix.length ? prefix : new Array(key)),
        doSet(parent[key]),
        ...parent.slice(key + 1),
      ]
    }
    return [...new Array(key), doSet()]
  }

  return doSet(obj)
}

export function callUpdater<T>(updater: Updater<T>, object: T): T {
  return typeof updater === 'function'
    ? (updater as (...args: Array<any>) => any)(object)
    : updater
}

export function clearArray(arr: Array<any>): void {
  // Don't you dare use arr.length = 0. I'll find you. ~Luca
  arr.splice(0, arr.length)
}

export function normalizeToArray<T>(
  input: null | undefined | void | ReadonlyOneOrMany<T>,
): ReadonlyArray<T> {
  if (Array.isArray(input)) return input
  if (input === null || input === undefined) return []
  return [input as T]
}

export function concatenateFieldNames(nameA: string, nameB: string): string {
  if (nameA.length === 0) return nameB
  if (nameB.length === 0) return nameA
  if (nameB.startsWith('[')) return `${nameA}${nameB}`
  return `${nameA}.${nameB}`
}

export function isPromiseLike<T>(
  value: T | PromiseLike<T>,
): value is PromiseLike<T> {
  return (
    value !== null &&
    (typeof value === 'object' || typeof value === 'function') &&
    'then' in value &&
    typeof value.then === 'function'
  )
}

/**
 * Just `Array.isArray`, but better typed. We *could* make this with declaration merging,
 * but I'd prefer to avoid introducing edge cases.
 */
export const isReadonlyArray: (arg: any) => arg is ReadonlyArray<any> =
  Array.isArray

/** Initializes the property on first access and caches it on that instance. */
export function defineLazyInstanceProp<TClass extends object, TValue>(
  classPrototype: TClass,
  name: PropertyKey,
  initialize: (instance: TClass) => TValue,
): void {
  Object.defineProperty(classPrototype, name, {
    configurable: true,
    enumerable: true,
    get(this: TClass) {
      const value = initialize(this)

      Object.defineProperty(this, name, {
        configurable: true,
        enumerable: true,
        writable: true,
        value,
      })
      return value
    },
  })
}
