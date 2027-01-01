import type { FunctionComponent } from 'react'
import type {
  FieldComponentTree,
  namespaceSymbol,
} from './helpers/fieldComponent.lib'

/** A group of components created by `formHook.namespace()`. */
export type ComponentNamespace<TTree extends ReactComponentTree> = TTree & {
  readonly [namespaceSymbol]: true
}

/**
 * A recursively nested collection of field or form components registered with
 * `createFormHook`.
 *
 * Component trees are inferred from `fieldComponents` and `formComponents` in normal usage.
 * This type is primarily useful when building wrappers around
 * `createFormHook` or declaring reusable component registries.
 *
 * @example
 * ```tsx
 * const { formHook } = getFormHookHelpers()
 * const fields = {
 *   inputs: formHook.namespace({ TextField }),
 * } satisfies ReactComponentTree
 * ```
 */
export type ReactComponentTree = {
  readonly [name: string]:
    FunctionComponent<any> | ComponentNamespace<ReactComponentTree>
}

export interface ReactFormComponentMap<
  out TFormComponents extends ReactComponentTree,
  out TFieldComponents extends FieldComponentTree,
> {
  /** Components exposed on each App Form API. */
  readonly formComponents: TFormComponents
  /** Components and component namespaces exposed on each App Field API. */
  readonly fieldComponents: TFieldComponents
}

export type AnyReactFormComponentMap = ReactFormComponentMap<
  ReactComponentTree,
  FieldComponentTree
>

export type DefaultReactFormComponentMap = ReactFormComponentMap<
  Record<never, never>,
  Record<never, never>
>
