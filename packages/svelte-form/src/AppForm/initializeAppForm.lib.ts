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

/** Joins two component trees, merging namespaces they share. */
function mergeComponentTrees(
  base: SvelteComponentTree,
  added: SvelteComponentTree,
): SvelteComponentTree {
  const merged: Record<string, SvelteComponentTree[string]> = { ...base }
  for (const [name, value] of Object.entries(added)) {
    const current = merged[name]
    merged[name] =
      typeof current === 'object' && typeof value === 'object'
        ? mergeComponentTrees(current, value)
        : value
  }
  return merged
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
        ? mergeComponentTrees(hookFieldComponents, fieldComponents)
        : hookFieldComponents,
    )
  }
}
