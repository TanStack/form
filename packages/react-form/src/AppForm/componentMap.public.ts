import type { FunctionComponent } from 'react'
import type { fieldNamespaceSymbol } from './helpers/fieldComponent.lib'

/** A nested set of field components created by `fieldComponent.namespace()`. */
export interface FieldComponentNamespace<out TTree extends ReactComponentTree> {
  readonly [fieldNamespaceSymbol]: TTree
}

/**
 * A recursively nested collection of field components registered with
 * `createFormHook`.
 *
 * Component trees are inferred from `fieldComponents` in normal usage.
 * This type is primarily useful when building wrappers around
 * `createFormHook` or declaring reusable component registries.
 *
 * @example
 * ```tsx
 * const { fieldComponent } = getFormHookHelpers()
 * const fields = {
 *   inputs: fieldComponent.namespace({ TextField }),
 * } satisfies ReactComponentTree
 * ```
 */
export type ReactComponentTree = {
  readonly [name: string]:
    FunctionComponent<any> | FieldComponentNamespace<ReactComponentTree>
}

/** A flat collection of renderable form components. */
export type ReactFormComponents = {
  readonly [name: string]: FunctionComponent<any>
}

export interface ReactFormComponentMap<
  out TFormComponents extends ReactFormComponents,
  out TFieldComponents extends ReactComponentTree,
> {
  /** Components exposed on each App Form API. */
  readonly formComponents: TFormComponents
  /** Components and component namespaces exposed on each App Field API. */
  readonly fieldComponents: TFieldComponents
}

export type AnyReactFormComponentMap = ReactFormComponentMap<
  ReactFormComponents,
  ReactComponentTree
>

export type DefaultReactFormComponentMap = ReactFormComponentMap<
  Record<never, never>,
  Record<never, never>
>
