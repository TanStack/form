import { InternalFormApi } from '@tanstack/form-core/internals'
import { attachSvelteAppFormComponents } from './Components.lib.js'
import type {
  AnyFormOptions,
  TanStackFormDefaultOptions,
} from '@tanstack/form-core'
import type { InternalSvelteFormApi } from '../createForm.svelte.js'
import type {
  SvelteComponentTree,
  SvelteFormComponents,
} from './componentMap.public.js'

interface AnyCreateFormHookOptions {
  formComponents?: SvelteFormComponents
  fieldComponents?: SvelteComponentTree
  defaultOptions?: TanStackFormDefaultOptions
}

export function createAppFormInitializer(
  createOptions: AnyCreateFormHookOptions,
): (options: AnyFormOptions) => InternalSvelteFormApi {
  const defaultOptions = createOptions.defaultOptions
  const hookFieldComponents = createOptions.fieldComponents ?? {}

  return (options) => {
    const { fieldComponents } = options as {
      fieldComponents?: SvelteComponentTree
    }
    return attachSvelteAppFormComponents(
      new InternalFormApi(options, defaultOptions),
      createOptions.formComponents ?? {},
      fieldComponents
        ? { ...hookFieldComponents, ...fieldComponents }
        : hookFieldComponents,
    )
  }
}
