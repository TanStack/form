import { createAppFormFactory } from './ReactAppFormApi.lib'
import type { InternalReactFormApi } from '../ReactForm/ReactFormApi.lib'
import type { AnyReactFormComponentMap } from './componentMap.public'
import type {
  AnyFormOptions,
  TanStackFormDefaultOptions,
} from '@tanstack/form-core'

interface AnyCreateFormHookOptions extends Partial<AnyReactFormComponentMap> {
  defaultOptions?: TanStackFormDefaultOptions
}

export function createAppFormInitializer(
  createOptions: AnyCreateFormHookOptions,
): (options: AnyFormOptions) => InternalReactFormApi {
  const createAppForm = createAppFormFactory(createOptions)
  const defaultOptions = createOptions.defaultOptions
  return (options) => {
    return createAppForm(options, defaultOptions)
  }
}
