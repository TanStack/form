import { bindFormComponent } from './helperFactories.lib.js'
import type { InternalSvelteFormApi } from '../createForm.svelte.js'
import type { SvelteFormComponents } from './componentMap.public.js'

export function attachSvelteAppFormComponents(
  form: InternalSvelteFormApi,
  formComponents: SvelteFormComponents,
): InternalSvelteFormApi {
  for (const [name, component] of Object.entries(formComponents)) {
    Object.assign(form, { [name]: bindFormComponent(component, form) })
  }

  return form
}
