import { InternalFormApi } from '@tanstack/form-core/internals'
import { useSelector } from '@tanstack/svelte-store'
import { onMount } from 'svelte'
import Field from './Field.svelte'
import FormGroup from './FormGroup.svelte'
import Subscribe from './Subscribe.svelte'
import { withComponentProps } from './utils.lib.js'
import type {
  AnyFormOptions,
  TanStackFormDefaultOptions,
} from '@tanstack/form-core'
import type { SvelteFormSelectors } from './formApiTypes.public.js'
import type { SvelteTanStackFormComponents } from './Components.public.js'
import type { SvelteComponentTree } from './AppForm/componentMap.public.js'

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
    fieldComponents: SvelteComponentTree = {},
  ) {
    super(options, defaultOptions)

    this.Field = ((internals, props) =>
      Field(
        internals,
        withComponentProps(props, { form: this, fieldComponents }),
      )) as InternalSvelteFormApi['Field']
    this.ArrayField = ((internals, props) =>
      Field(
        internals,
        withComponentProps(props, { form: this, array: true, fieldComponents }),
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
