import FormFieldComponent from './FormFieldComponent.svelte'
import { forwardExports } from './utils.lib.js'
import type { Component } from 'svelte'
import type { SvelteComponentTree } from './AppForm/componentMap.public'

/**
 * Puts each field component on a form or a form group, where it takes the
 * `name` of its field and renders that field around itself. Namespaces become
 * objects of their components. A key the form or the group already has, such
 * as `Field`, is left alone.
 */
export function attachFormFieldComponents(
  target: Record<string, any>,
  fieldComponents: SvelteComponentTree,
  form: Record<string, any> = target,
): void {
  for (const [key, entry] of Object.entries(fieldComponents)) {
    // A form group is a proxy, which `in` does not see through.
    if (key in target || target[key] !== undefined) continue
    if (typeof entry === 'object') {
      // Without a prototype, a component can take a name such as `toString`.
      const namespace: Record<string, any> = Object.create(null)
      attachFormFieldComponents(namespace, entry, form)
      target[key] = namespace
      continue
    }
    target[key] = ((internals: any, props: any) => {
      const wrapper = FormFieldComponent(internals, {
        form,
        component: entry,
        props,
      })
      return forwardExports(() => wrapper.getExports())
    }) as Component<any>
  }
}
