import { selectArrayFieldState } from '@tanstack/form-core/internals'
import { shallow, useSelector } from '@tanstack/react-store'
import { useMemo } from 'react'
import type { AnyInternalFieldApi } from '@tanstack/form-core/internals'

// Read the store on the original field API so it owns the lazily created store.
export function useValueFieldSubscription(
  fieldApi: AnyInternalFieldApi,
  _subscribeToMeta?: boolean,
  fieldPrototype = fieldApi,
): AnyInternalFieldApi {
  const state = useSelector(fieldApi.store, (s) => s)

  return useMemo(() => {
    void state
    return Object.create(fieldPrototype)
  }, [fieldPrototype, state])
}

export function useArrayFieldSubscription(
  fieldApi: AnyInternalFieldApi,
  subscribeToMeta = false,
  fieldPrototype = fieldApi,
): AnyInternalFieldApi {
  const selection = useSelector(
    fieldApi.store,
    (state) => selectArrayFieldState(state, subscribeToMeta),
    { compare: shallow },
  )

  return useMemo(() => {
    void selection
    return Object.create(fieldPrototype)
  }, [fieldPrototype, selection])
}
