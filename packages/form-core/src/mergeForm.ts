import type {
  FormApi,
  FormAsyncValidateOrFn,
  FormValidateOrFn,
} from './FormApi'

function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (typeof value !== 'object' || value === null) return false
  const proto = Object.getPrototypeOf(value)
  return proto === Object.prototype || proto === null
}

function isValidKey(key: string | number | symbol): boolean {
  const dangerousProps = ['__proto__', 'constructor', 'prototype']
  return !dangerousProps.includes(String(key))
}

/**
 * @private
 */
export function mutateMergeDeep(
  target: object | null | undefined,
  source: object | null | undefined,
): object {
  // Early return if either is not an object
  if (target === null || target === undefined || typeof target !== 'object')
    return {} as object
  if (source === null || source === undefined || typeof source !== 'object')
    return target

  const targetKeys = Object.keys(target)
  const sourceKeys = Object.keys(source)
  const keySet = new Set([...targetKeys, ...sourceKeys])

  for (const key of keySet) {
    if (!isValidKey(key)) continue

    const targetKey = key as keyof typeof target
    const sourceKey = key as keyof typeof source

    if (!Object.hasOwn(source, sourceKey)) continue

    const sourceValue = source[sourceKey] as unknown
    const targetValue = target[targetKey] as unknown

    // Handle arrays
    if (Array.isArray(targetValue) && Array.isArray(sourceValue)) {
      Object.defineProperty(target, key, {
        value: [...sourceValue],
        enumerable: true,
        writable: true,
        configurable: true,
      })
      continue
    }

    // Only merge plain objects recursively. Non-plain values (Date, Map,
    // Set, RegExp, File, class instances, ...) carry their state outside
    // own enumerable keys, so merging into them would silently keep the
    // target value; replace them instead.
    const areObjects = isPlainObject(targetValue) && isPlainObject(sourceValue)

    if (areObjects) {
      mutateMergeDeep(targetValue as object, sourceValue as object)
      continue
    }

    // Handle all other cases
    Object.defineProperty(target, key, {
      value: sourceValue,
      enumerable: true,
      writable: true,
      configurable: true,
    })
  }

  return target
}

export function mergeForm<
  TFormData,
  TOnMount extends undefined | FormValidateOrFn<TFormData>,
  TOnChange extends undefined | FormValidateOrFn<TFormData>,
  TOnChangeAsync extends undefined | FormAsyncValidateOrFn<TFormData>,
  TOnBlur extends undefined | FormValidateOrFn<TFormData>,
  TOnBlurAsync extends undefined | FormAsyncValidateOrFn<TFormData>,
  TOnSubmit extends undefined | FormValidateOrFn<TFormData>,
  TOnSubmitAsync extends undefined | FormAsyncValidateOrFn<TFormData>,
  TOnDynamic extends undefined | FormValidateOrFn<TFormData>,
  TOnDynamicAsync extends undefined | FormAsyncValidateOrFn<TFormData>,
  TOnServer extends undefined | FormAsyncValidateOrFn<TFormData>,
  TSubmitMeta = never,
>(
  baseForm: FormApi<
    TFormData,
    TOnMount,
    TOnChange,
    TOnChangeAsync,
    TOnBlur,
    TOnBlurAsync,
    TOnSubmit,
    TOnSubmitAsync,
    TOnDynamic,
    TOnDynamicAsync,
    TOnServer,
    TSubmitMeta
  >,
  state: Partial<
    FormApi<
      TFormData,
      TOnMount,
      TOnChange,
      TOnChangeAsync,
      TOnBlur,
      TOnBlurAsync,
      TOnSubmit,
      TOnSubmitAsync,
      TOnDynamic,
      TOnDynamicAsync,
      TOnServer,
      TSubmitMeta
    >['state']
  >,
) {
  mutateMergeDeep(baseForm.state, state)
  return baseForm
}
