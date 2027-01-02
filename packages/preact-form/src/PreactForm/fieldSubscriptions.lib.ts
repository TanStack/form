import { selectArrayFieldState } from '@tanstack/form-core/internals'
import { shallow, useSelector } from '@tanstack/preact-store'
import { useMemo } from 'preact/compat'
import type { AnyInternalFieldApi } from '@tanstack/form-core/internals'

export function useValueFieldSubscription(
  fieldApi: AnyInternalFieldApi,
): AnyInternalFieldApi {
  const value = useSelector(fieldApi.store, (state) => state.value)
  const meta = useSelector(fieldApi.store, (state) => state.meta)

  return useMemo(() => {
    void meta
    void value
    return Object.create(fieldApi)
  }, [fieldApi, meta, value])
}

export function useArrayFieldSubscription(
  fieldApi: AnyInternalFieldApi,
): AnyInternalFieldApi {
  const selection = useSelector(
    fieldApi.store,
    (state) => selectArrayFieldState(state),
    { compare: shallow },
  )

  return useMemo(() => {
    void selection
    return Object.create(fieldApi)
  }, [fieldApi, selection])
}
