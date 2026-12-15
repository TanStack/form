import FormFieldComponent from './FormFieldComponent.svelte'
import { withComponentProps } from './utils.lib.js'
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
      const namespace: Record<string, any> = {}
      attachFormFieldComponents(namespace, entry, form)
      target[key] = namespace
      continue
    }
    target[key] = ((internals: any, props: any) =>
      FormFieldComponent(
        internals,
        withComponentProps(props, {
          tanstackForm: form,
          tanstackFieldComponent: entry,
        }),
      )) as Component<any>
  }
}
