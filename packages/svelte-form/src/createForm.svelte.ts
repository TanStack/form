import { InternalFormApi } from '@tanstack/form-core/internals'
import { useSelector } from '@tanstack/svelte-store'
import { onMount } from 'svelte'
import { createSubscriber } from 'svelte/reactivity'
import Field from './Field.svelte'
import FormGroup from './FormGroup.svelte'
import Subscribe from './Subscribe.svelte'
import { withComponentProps } from './utils.lib.js'
import type { AnyFormOptions } from '@tanstack/form-core'
import type { Component } from 'svelte'
import type { AnyInternalFormApi } from '@tanstack/form-core/internals'
import type { SvelteTanStackFormComponents } from './Components.public'
import type { SvelteComponentTree } from './AppForm/componentMap.public'

export interface InternalSvelteFormApi
  extends AnyInternalFormApi, SvelteTanStackFormComponents<any, any> {
  _Subscribe: Component<any>
  useSelector: <TSelected = any>(
    selector?: (state: any) => TSelected,
  ) => { readonly current: TSelected }
}

export function attachSvelteFormComponents(
  form: AnyInternalFormApi,
  fieldComponents: SvelteComponentTree | null,
): InternalSvelteFormApi {
  const result = form as InternalSvelteFormApi

  result.Field = ((internals: any, props: any) =>
    Field(
      internals,
      withComponentProps(props, {
        form,
        fieldComponents: fieldComponents ?? {},
      }),
    )) as never
  result.ArrayField = ((internals: any, props: any) =>
    Field(
      internals,
      withComponentProps(props, {
        form,
        array: true,
        fieldComponents: fieldComponents ?? {},
      }),
    )) as never
  result._Subscribe = (internals, props) => Subscribe(internals, props)
  result.Subscribe = ((internals: any, props: any) =>
    Subscribe(
      internals,
      withComponentProps(props, { source: form.atom }),
    )) as never
  result.FormGroup = ((internals: any, props: any) =>
    FormGroup(internals, withComponentProps(props, { form }))) as never
  result.useSelector = ((selector?: (state: any) => any) =>
    useSelector(form.atom, selector)) as never
  Object.defineProperty(result, 'state', {
    configurable: true,
    get: createReactiveState(form.atom),
  })

  return result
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
  return attachSvelteFormComponents(new InternalFormApi(options), null)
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
