import { createAppFormFactory } from './SvelteAppFormApi.lib.js'
import type { InternalSvelteFormApi } from '../SvelteForm/SvelteFormApi.lib.svelte.js'
import type { AnySvelteFormComponentMap } from './componentMap.public.js'
import type {
  AnyFormOptions,
  TanStackFormDefaultOptions,
} from '@tanstack/form-core'

interface AnyCreateFormHookOptions extends Partial<AnySvelteFormComponentMap> {
  defaultOptions?: TanStackFormDefaultOptions
}

export function createAppFormInitializer(
  createOptions: AnyCreateFormHookOptions,
): (options: AnyFormOptions) => InternalSvelteFormApi {
  const createAppForm = createAppFormFactory(createOptions)
  const defaultOptions = createOptions.defaultOptions
  return (options) => {
    return createAppForm(options, defaultOptions)
  }
}
