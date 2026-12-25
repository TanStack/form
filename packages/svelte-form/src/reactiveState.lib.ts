import { createSubscriber } from 'svelte/reactivity'
import type { ReadonlyAtom } from '@tanstack/svelte-store'

/** Form state and field group values have fixed keys. Each getter tracks its own key. */
export function createReactiveState<TState extends object>(
  atom: ReadonlyAtom<TState>,
  keys: ReadonlyArray<keyof TState> = Object.keys(atom.get()) as Array<
    keyof TState
  >,
): TState {
  const state = {} as TState

  function createKeySubscriber(key: keyof TState) {
    return createSubscriber((update) => {
      let current = atom.get()[key]
      return atom.subscribe((next) => {
        const value = next[key]
        if (Object.is(current, value)) return
        current = value
        update()
      }).unsubscribe
    })
  }

  for (const key of keys) {
    let subscribe: (() => void) | undefined

    Object.defineProperty(state, key, {
      enumerable: true,
      get() {
        subscribe ??= createKeySubscriber(key)
        subscribe()
        return atom.get()[key]
      },
    })
  }

  return state
}
