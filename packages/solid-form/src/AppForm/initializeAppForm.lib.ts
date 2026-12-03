import { InternalFormApi } from '@tanstack/form-core/internals'
import { attachSolidAppFormComponents } from './Components.lib'
import type {
  AnyFormOptions,
  TanStackFormDefaultOptions,
} from '@tanstack/form-core'
import type { InternalSolidFormApi } from '../SolidFormApi.lib'
import type { Component } from 'solid-js'

interface AnyCreateFormHookOptions {
  formComponents: Record<string, Component<any>>
  fieldComponents: Record<string, Component<any>>
  defaultOptions?: TanStackFormDefaultOptions
}

export function createAppFormInitializer(
  createOptions: AnyCreateFormHookOptions,
): (options: AnyFormOptions) => InternalSolidFormApi {
  const defaultOptions = createOptions.defaultOptions

  return (options) => {
    const form = new InternalFormApi(options, defaultOptions)
    return attachSolidAppFormComponents(
      form,
      createOptions.formComponents,
      createOptions.fieldComponents,
    ) as never
  }
}
