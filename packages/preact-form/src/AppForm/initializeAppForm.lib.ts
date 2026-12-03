import { InternalFormApi } from '@tanstack/form-core/internals'
import { attachPreactAppFormComponents } from './Components.lib'
import type {
  AnyFormOptions,
  TanStackFormDefaultOptions,
} from '@tanstack/form-core'
import type { InternalPreactFormApi } from '../PreactForm/PreactFormApi.lib'
import type { FunctionComponent } from 'preact/compat'

interface AnyCreateFormHookOptions {
  formComponents: Record<string, FunctionComponent<any>>
  fieldComponents: Record<string, FunctionComponent<any>>
  defaultOptions?: TanStackFormDefaultOptions
}

export function createAppFormInitializer(
  createOptions: AnyCreateFormHookOptions,
): (options: AnyFormOptions) => InternalPreactFormApi {
  const defaultOptions = createOptions.defaultOptions

  return (options) => {
    const form = new InternalFormApi(options, defaultOptions)
    const extendedForm = attachPreactAppFormComponents(
      form,
      createOptions.formComponents,
      createOptions.fieldComponents,
    )

    return extendedForm as never
  }
}
