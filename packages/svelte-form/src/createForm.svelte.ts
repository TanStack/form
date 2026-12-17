import { InternalFormApi } from '@tanstack/form-core/internals'
import { onMount } from 'svelte'
import Field from './Field.svelte'
import FormGroup from './FormGroup.svelte'
import { withComponentProps } from './utils.lib.js'
import { createReactiveState } from './reactiveState.lib.js'
import type { AnyFormOptions } from '@tanstack/form-core'
import type { AnyInternalFormApi } from '@tanstack/form-core/internals'
import type { SvelteTanStackFormComponents } from './Components.public'
import type { SvelteComponentTree } from './AppForm/componentMap.public'

export interface InternalSvelteFormApi
  extends AnyInternalFormApi, SvelteTanStackFormComponents<any, any> {}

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
  result.FormGroup = ((internals: any, props: any) =>
    FormGroup(internals, withComponentProps(props, { form }))) as never
  Object.defineProperty(result, 'state', {
    configurable: true,
    get: createReactiveState(form.atom),
  })

  return result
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
