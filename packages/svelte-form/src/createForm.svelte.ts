import { InternalFormApi } from '@tanstack/form-core/internals'
import { useSelector } from '@tanstack/svelte-store'
import { onMount } from 'svelte'
import Field from './Field.svelte'
import FormGroup from './FormGroup.svelte'
import Subscribe from './Subscribe.svelte'
import { withComponentProps } from './utils.lib.js'
import { attachFormFieldComponents } from './formFieldComponents.lib'
import type { AnyFormOptions } from '@tanstack/form-core'
import type { Component } from 'svelte'
import type { AnyInternalFormApi } from '@tanstack/form-core/internals'
import type { SvelteTanStackFormComponents } from './Components.public'
import type { SvelteComponentTree } from './AppForm/componentMap.public'

export interface InternalSvelteFormApi
  extends AnyInternalFormApi, SvelteTanStackFormComponents<any, any> {
  _Subscribe: Component<any>
  _fieldComponents?: SvelteComponentTree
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

  if (fieldComponents) {
    result._fieldComponents = fieldComponents
    attachFormFieldComponents(result, fieldComponents)
  }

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
