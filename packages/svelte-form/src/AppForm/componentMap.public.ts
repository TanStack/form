import type { Component } from 'svelte'

/**
 * A type helper for grouping field components by name. You can nest groups
 * to expose a component as `field.inputs.TextField`, for example.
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
  /** A component or a group of components under this name. */
  readonly [name: string]: Component<any> | SvelteComponentTree
}

/** A type helper for a flat collection of form components keyed by name. */
export type SvelteFormComponents = {
  /** The component to expose on the form under this name. */
  readonly [name: string]: Component<any>
}

/**
 * The form and field components registered together with `createFormHook`.
 *
 * @typeParam TFormComponents - Library-managed. Do not specify explicitly.
 * @typeParam TFieldComponents - Library-managed. Do not specify explicitly.
 */
export interface SvelteFormComponentMap<
  out TFormComponents extends SvelteFormComponents,
  out TFieldComponents extends SvelteComponentTree,
> {
  /** Components available directly on each form, such as `form.SubmitButton`. */
  readonly formComponents: TFormComponents
  /** Components and nested groups available on fields, such as `field.inputs.TextField`. */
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
