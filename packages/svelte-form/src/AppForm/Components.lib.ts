import { attachSvelteFormComponents } from '../createForm.svelte.js'
import { bindFormComponent } from './helperFactories.lib.js'
import type { AnyInternalFormApi } from '@tanstack/form-core/internals'
import type { InternalSvelteFormApi } from '../createForm.svelte.js'
import type {
  SvelteComponentTree,
  SvelteFormComponents,
} from './componentMap.public.js'

export function attachSvelteAppFormComponents(
  form: AnyInternalFormApi,
  formComponents: SvelteFormComponents,
  fieldComponents: SvelteComponentTree,
): InternalSvelteFormApi {
  const result = attachSvelteFormComponents(form, fieldComponents)

  for (const [name, component] of Object.entries(formComponents)) {
    Object.assign(result, { [name]: bindFormComponent(component, result) })
  }

  return result
}
