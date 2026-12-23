import type { SvelteComponentTree } from './AppForm/componentMap.public.js'

declare const fieldComponentsSymbol: unique symbol

// Preserve component-map compatibility across Svelte's generic component signatures.
export interface SvelteFieldComponentsType<
  TFieldComponents extends SvelteComponentTree,
> {
  readonly [fieldComponentsSymbol]?: TFieldComponents
}
