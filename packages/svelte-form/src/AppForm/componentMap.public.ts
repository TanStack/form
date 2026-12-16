import type { Component } from 'svelte'

/**
 * A recursively nested collection of field components registered with
 * `createFormHook`.
 *
 * Component trees are inferred from `fieldComponents` in normal usage.
 * This type is primarily useful when building wrappers around
 * `createFormHook` or declaring reusable component registries.
 *
 * @example
 * ```ts
 * const fields = {
 *   inputs: {
 *     TextField,
 *   },
 * } satisfies SvelteComponentTree
 * ```
 */
export type SvelteComponentTree = {
  readonly [name: string]: Component<any> | SvelteComponentTree
}

/** A flat collection of renderable form components. */
export type SvelteFormComponents = {
  readonly [name: string]: Component<any>
}

export interface SvelteFormComponentMap<
  out TFormComponents extends SvelteFormComponents,
  out TFieldComponents extends SvelteComponentTree,
> {
  /** Components exposed on each App Form API. */
  readonly formComponents: TFormComponents
  /** Components and component namespaces exposed on each App Field API. */
  readonly fieldComponents: TFieldComponents
}

export type AnySvelteFormComponentMap = SvelteFormComponentMap<
  SvelteFormComponents,
  SvelteComponentTree
>

export type DefaultSvelteFormComponentMap = SvelteFormComponentMap<
  Record<never, never>,
  Record<never, never>
>
