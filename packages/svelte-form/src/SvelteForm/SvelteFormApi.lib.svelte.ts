import { InternalFormApi } from '@tanstack/form-core/internals'
import { useSelector } from '@tanstack/svelte-store'
import { onMount } from 'svelte'
import { createSubscriber } from 'svelte/reactivity'
import Subscribe from '../Subscribe.svelte'
import { withComponentProps } from '../utils.lib.js'
import Field from './Field.svelte'
import FormGroup from './FormGroup.svelte'
import type {
  AnyFormOptions,
  TanStackFormDefaultOptions,
} from '@tanstack/form-core'
import type { SvelteFormSelectors } from './formApiTypes.public.js'
import type { SvelteTanStackFormComponents } from './Components.public.js'

export class InternalSvelteFormApi
  extends InternalFormApi<any>
  implements SvelteTanStackFormComponents<any, any>
{
  Field: SvelteTanStackFormComponents<any, any>['Field']
  ArrayField: SvelteTanStackFormComponents<any, any>['ArrayField']
  Subscribe: SvelteTanStackFormComponents<any, any>['Subscribe']
  FormGroup: SvelteTanStackFormComponents<any, any>['FormGroup']
  useSelector: SvelteFormSelectors<any, any>['useSelector'] = (selector) =>
    useSelector(this.atom, selector)

  constructor(
    options: AnyFormOptions,
    defaultOptions?: TanStackFormDefaultOptions,
  ) {
    super(options, defaultOptions)

    Object.defineProperty(this, 'state', {
      configurable: true,
      get: createReactiveState(this.atom),
    })

    this.Field = ((internals, props) =>
      Field(
        internals,
        withComponentProps(props, { form: this }),
      )) as InternalSvelteFormApi['Field']
    this.ArrayField = ((internals, props) =>
      Field(
        internals,
        withComponentProps(props, { form: this, array: true }),
      )) as InternalSvelteFormApi['ArrayField']
    this.Subscribe = ((internals, props) =>
      Subscribe(
        internals,
        withComponentProps(props, { source: this.atom }),
      )) as InternalSvelteFormApi['Subscribe']
    this.FormGroup = ((internals, props) =>
      FormGroup(
        internals,
        withComponentProps(props, { form: this }),
      )) as InternalSvelteFormApi['FormGroup']
  }
}

/**
 * Reads the state of a form reactively, one key at a time: markup that reads
 * `form.state.isSubmitting` updates only when `isSubmitting` changes. Each read
 * returns the current state, so the form itself never reads a stale one.
 */
function createReactiveState<TState extends object>(atom: {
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
      get(target, key, receiver) {
        track(key)
        return Reflect.get(target, key, receiver)
      },
    })
}

export function initializeForm(options: AnyFormOptions): InternalSvelteFormApi {
  return new InternalSvelteFormApi(options)
}

export function createInternalForm(
  options: () => AnyFormOptions,
  initialize: (options: AnyFormOptions) => InternalSvelteFormApi,
): InternalSvelteFormApi {
  const form = initialize(options())

  $effect.pre(() => {
    form._update(options())
  })
  onMount(() => form.mount())

  return form
}
