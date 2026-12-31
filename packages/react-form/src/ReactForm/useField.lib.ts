import { useEffect, useMemo, useRef } from 'react'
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

  const fieldApi = useMemo(() => {
    void resetVersion
    return options.form._getOrCreateFieldApi({
      ...optionsRef.current,
      name: options.name,
    })
  }, [options.name, options.form, resetVersion])

  useEffect(() => fieldApi._update(options))

  useEffect(() => {
    const cleanup = fieldApi._register()
    return cleanup
  }, [fieldApi])

  return fieldApi
}
