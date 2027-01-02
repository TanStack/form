import { useEffect, useMemo, useReducer, useRef } from 'react'
import { useSelector } from '@tanstack/react-store'
import type {
  AnyInternalFieldApi,
  InternalFormApi,
} from '@tanstack/form-core/internals'
import type { ReactFormFieldProps } from './Components.public'

interface InternalFieldProps extends ReactFormFieldProps<
  any,
  any,
  any,
  any,
  any,
  any,
  any,
  any,
  any
> {
  form: InternalFormApi<any>
}

export function useField(options: InternalFieldProps): AnyInternalFieldApi {
  const optionsRef = useRef(options)
  optionsRef.current = options

  const resetVersion = useSelector(options.form._atoms.resetVersion)

  // TODO I'm addressing this with some segment trie restructuring. This is ugly af.
  // ~Luca
  const [remountVersion, remount] = useReducer(
    (version: number) => version + 1,
    0,
  )

  const fieldApi = useMemo(() => {
    void remountVersion
    void resetVersion
    return options.form._getOrCreateFieldApi({
      ...optionsRef.current,
      name: options.name,
    })
  }, [options.name, options.form, resetVersion, remountVersion])
  const store = fieldApi._atoms.store ?? fieldApi.store

  useEffect(() => {
    if (fieldApi._atoms.store === store) fieldApi._update(options)
  })

  useEffect(() => {
    // Cleanup can release the store or a sibling can stop watching this
    // field and prune it between render and registration.
    if (
      fieldApi._atoms.store !== store ||
      fieldApi._parent._getChild(fieldApi._segment) !== fieldApi
    ) {
      remount()
      return
    }
    return fieldApi._register()
  }, [fieldApi, store])

  return fieldApi
}
