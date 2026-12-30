import { shallow } from '@tanstack/svelte-store'
import { untrack } from 'svelte'
import type {
  AnyInternalFieldApi,
  InternalBaseFieldMeta,
} from '@tanstack/form-core/internals'

export function useFieldSubscription(
  getField: () => AnyInternalFieldApi,
  array: boolean,
  subscribeToMeta: () => boolean,
) {
  function getSelector() {
    if (!array) {
      return (field: AnyInternalFieldApi) => ({
        value: field.value,
        meta: field.meta,
      })
    }
    // Read outside the selector, so toggling it selects again.
    const withMeta = subscribeToMeta()
    return (field: AnyInternalFieldApi) => ({
      length: field.value.length,
      metaOrArrayVersion: withMeta
        ? field.meta
        : (field.meta as InternalBaseFieldMeta)._arrayVersion,
    })
  }

  let selected = $state.raw(getSelector()(getField()))

  $effect(() => {
    const field = getField()
    const selector = getSelector()
    const update = () => {
      const next = selector(field)
      if (!shallow(selected, next)) selected = next
    }
    untrack(update)
    const subscription = field.store.subscribe(update)
    return () => subscription.unsubscribe()
  })

  return new Proxy({} as AnyInternalFieldApi, {
    get(_, property) {
      const field = getField()
      const state = selected
      if ('meta' in state) {
        if (property === 'value') return state.value
        if (property === 'meta') return state.meta
        if (property === 'errors') return state.meta.errors
      }
      // Public field methods are arrow functions. Binding components here
      // would give them a new identity on every read.
      return Reflect.get(field, property)
    },
  })
}
