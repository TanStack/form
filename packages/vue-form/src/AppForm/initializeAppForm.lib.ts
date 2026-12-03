import { InternalFormApi } from '@tanstack/form-core/internals'
import { attachVueAppFormComponents } from './Components.lib'
import type {
  AnyFormOptions,
  TanStackFormDefaultOptions,
} from '@tanstack/form-core'
import type { InternalVueFormApi } from '../VueForm/VueFormApi.lib'
import type { Component } from 'vue'

interface AnyCreateFormHookOptions {
  formComponents: Record<string, Component>
  fieldComponents: Record<string, Component>
  defaultOptions?: TanStackFormDefaultOptions
}

export function createAppFormInitializer(
  createOptions: AnyCreateFormHookOptions,
): (options: AnyFormOptions) => InternalVueFormApi {
  const defaultOptions = createOptions.defaultOptions

  return (options) =>
    attachVueAppFormComponents(
      new InternalFormApi(options, defaultOptions),
      createOptions.formComponents,
      createOptions.fieldComponents,
    ) as never
}
