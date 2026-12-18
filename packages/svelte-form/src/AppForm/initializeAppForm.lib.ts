import { InternalFormApi } from '@tanstack/form-core/internals'
import { attachSvelteAppFormComponents } from './Components.lib.js'
import type {
  AnyFormOptions,
  TanStackFormDefaultOptions,
} from '@tanstack/form-core'
import type { InternalSvelteFormApi } from '../createForm.svelte.js'
import type { Component } from 'svelte'

interface AnyCreateFormHookOptions {
  formComponents: Record<string, Component<any>>
  fieldComponents: Record<string, Component<any>>
  defaultOptions?: TanStackFormDefaultOptions
}

export function createAppFormInitializer(
  createOptions: AnyCreateFormHookOptions,
): (options: AnyFormOptions) => InternalSvelteFormApi {
  const defaultOptions = createOptions.defaultOptions

  return (options) =>
    attachSvelteAppFormComponents(
      new InternalFormApi(options, defaultOptions),
      createOptions.formComponents,
      createOptions.fieldComponents,
    ) as never
}
