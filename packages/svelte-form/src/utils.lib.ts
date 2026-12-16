import type { Component } from 'svelte'

export function withComponentProps<
  TProps extends object,
  TExtra extends object,
>(props: TProps, extra: TExtra): TProps & TExtra {
  return new Proxy(props as TProps & TExtra, {
    get(target, property, receiver) {
      if (Reflect.has(extra, property)) return Reflect.get(extra, property)
      return Reflect.get(target, property, receiver)
    },
    has(target, property) {
      return Reflect.has(extra, property) || Reflect.has(target, property)
    },
    ownKeys(target) {
      return [
        ...new Set([...Reflect.ownKeys(target), ...Reflect.ownKeys(extra)]),
      ]
    },
    getOwnPropertyDescriptor(target, property) {
      if (Reflect.has(extra, property)) {
        return {
          configurable: true,
          enumerable: true,
          value: Reflect.get(extra, property),
          writable: false,
        }
      }
      return Reflect.getOwnPropertyDescriptor(target, property)
    },
  })
}

/**
 * The exports of a wrapped component, read lazily: the component renders after
 * its wrapper returns, and its server build returns nothing.
 */
export function forwardExports(
  getExports: () => Record<PropertyKey, unknown> | undefined,
): Record<PropertyKey, unknown> {
  return new Proxy(
    {},
    {
      get: (_, property) => getExports()?.[property],
      has: (_, property) => property in (getExports() ?? {}),
    },
  )
}

/**
 * Similar to `Omit`, but preserves union props.
 */
export type OmitProps<TProps, TKey extends PropertyKey> = TProps extends unknown
  ? Omit<TProps, TKey>
  : never

/** The exports of a component, which `bind:this` receives. */
export type ComponentExports<TComponent> =
  TComponent extends Component<any, infer TExports> ? TExports : {}

type UnionToIntersection<T> = (
  T extends unknown ? (arg: T) => void : never
) extends (arg: infer TIntersection) => void
  ? TIntersection
  : never

/**
 * `unknown` for a single type, `never` for a union. Rejects a union of prop
 * keys, since a wrapper injects only one of them.
 */
export type NotUnion<T> = [T] extends [UnionToIntersection<T>] ? unknown : never
