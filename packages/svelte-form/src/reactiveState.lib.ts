import { createSubscriber } from 'svelte/reactivity'

/**
 * Reads the state of an atom reactively, one key at a time: markup that reads
 * `form.state.isSubmitting` updates only when `isSubmitting` changes. Each read
 * returns the current state, so the form itself never reads a stale one.
 */
export function createReactiveState<TState extends object>(atom: {
  get: () => TState
  subscribe: (listener: (state: TState) => void) => { unsubscribe: () => void }
}): () => TState {
  const subscribers = new Map<PropertyKey, () => void>()
  const track = (key: PropertyKey) => {
    let subscribe = subscribers.get(key)
    if (!subscribe) {
      subscribe = createSubscriber((update) => {
        let current = Reflect.get(atom.get(), key)
        return atom.subscribe((state) => {
          const next = Reflect.get(state, key)
          if (Object.is(next, current)) return
          current = next
          update()
        }).unsubscribe
      })
      subscribers.set(key, subscribe)
    }
    subscribe()
  }

  return () =>
    new Proxy(atom.get(), {
      // Reads the current state, so a kept proxy, such as
      // `$derived(form.state)`, still updates.
      get(_, key) {
        track(key)
        return Reflect.get(atom.get(), key)
      },
    })
}
