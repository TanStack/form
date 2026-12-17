import { attachSvelteFormComponents } from '../createForm.svelte'
import { bindFormComponent } from './helperFactories.lib'
import type { AnyInternalFormApi } from '@tanstack/form-core/internals'
import type { InternalSvelteFormApi } from '../createForm.svelte'
import type {
  SvelteComponentTree,
  SvelteFormComponents,
} from './componentMap.public'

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
