import { InternalFormApi } from '@tanstack/form-core/internals'
import { onMount } from 'svelte'
import { createReactiveState } from '../reactiveState.lib.js'
import { withComponentProps } from '../utils.lib.js'
import Field from './Field.svelte'
import FormGroup from './FormGroup.svelte'
import type {
  AnyFormOptions,
  TanStackFormDefaultOptions,
} from '@tanstack/form-core'
import type { SvelteTanStackFormComponents } from './Components.public.js'

export class InternalSvelteFormApi
  extends InternalFormApi<any>
  implements SvelteTanStackFormComponents<any, any>
{
  Field: SvelteTanStackFormComponents<any, any>['Field']
  ArrayField: SvelteTanStackFormComponents<any, any>['ArrayField']
  FormGroup: SvelteTanStackFormComponents<any, any>['FormGroup']

  private readonly reactiveState? = createReactiveState(this.store)

  override get state() {
    // The base constructor can read state before subclass fields initialize.
    return this.reactiveState ?? super.state
  }

  constructor(
    options: AnyFormOptions,
    defaultOptions?: TanStackFormDefaultOptions,
  ) {
    super(options, defaultOptions)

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
    this.FormGroup = ((internals, props) =>
      FormGroup(
        internals,
        withComponentProps(props, { form: this }),
      )) as InternalSvelteFormApi['FormGroup']
  }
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
