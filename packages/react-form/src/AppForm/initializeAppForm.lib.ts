import { createInternalReactAppFormApiClass } from './ReactAppFormApi.lib'
import type { InternalReactFormApi } from '../ReactForm/ReactFormApi.lib'
import type {
  ReactComponentTree,
  ReactFormComponents,
} from './componentMap.public'
import type {
  AnyFormOptions,
  TanStackFormDefaultOptions,
} from '@tanstack/form-core'

interface AnyCreateFormHookOptions {
  formComponents?: ReactFormComponents
  fieldComponents?: ReactComponentTree
  defaultOptions?: TanStackFormDefaultOptions
}

export function createAppFormInitializer(
  createOptions: AnyCreateFormHookOptions,
): (options: AnyFormOptions) => InternalReactFormApi {
  const InternalReactAppFormApi = createInternalReactAppFormApiClass(
    createOptions.formComponents ?? {},
    createOptions.fieldComponents ?? {},
  )

  const defaultOptions = createOptions.defaultOptions
  return (options) => {
    return new InternalReactAppFormApi(options, defaultOptions)
  }
}
