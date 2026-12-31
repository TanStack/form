import React from 'react'
import { FieldContext } from './contexts.lib'
import { namespaceSymbol } from './helpers/fieldComponent.lib'
import type { ReactComponentTree } from './componentMap.public'
import type { AnyInternalFieldApi } from '@tanstack/form-core/internals'
import type { FunctionComponent } from 'react'

type FieldOwnerContext = React.Context<AnyInternalFieldApi | null>
type FieldComponentFactory = (owner: FieldOwnerContext) => object
export type FieldComponentFactories = ReadonlyMap<
  string | symbol,
  FieldComponentFactory
>

function bindFieldComponent(
  name: string,
  Component: FunctionComponent<any>,
  OwnerContext: FieldOwnerContext,
): FunctionComponent<any> {
  // A parent control can render inside a child field. Select the parent again
  // before the prepared component reads FieldContext.
  // eslint-disable-next-line @eslint-react/no-forward-ref -- Support React 18.
  const Bound = React.forwardRef((props, ref) => {
    const field = React.useContext(OwnerContext)
    return (
      // eslint-disable-next-line @eslint-react/no-context-provider -- Support React 18.
      <FieldContext.Provider value={field}>
        {ref === null ? (
          <Component {...props} />
        ) : (
          <Component {...props} ref={ref} />
        )}
      </FieldContext.Provider>
    )
  })
  Bound.displayName = `TanStackForm.Field.${name}`
  return Bound
}

function createFieldProxyHandler(
  factories: FieldComponentFactories,
  owner: FieldOwnerContext,
): ProxyHandler<object> {
  const cache = new Map<string | symbol, object>()

  function getComponent(key: string | symbol): object | undefined {
    const cached = cache.get(key)
    if (cached) return cached

    const create = factories.get(key)
    if (!create) return undefined

    const component = create(owner)
    cache.set(key, component)
    return component
  }

  return {
    get(target, key): unknown {
      return getComponent(key) ?? Reflect.get(target, key)
    },
    has(target, key): boolean {
      return factories.has(key) || key in target
    },
    ownKeys(target): Array<string | symbol> {
      return [...new Set([...factories.keys(), ...Reflect.ownKeys(target)])]
    },
    getOwnPropertyDescriptor(target, key): PropertyDescriptor | undefined {
      if (factories.has(key)) {
        return {
          configurable: true,
          enumerable: true,
          get: () => getComponent(key),
        }
      }
      return Reflect.getOwnPropertyDescriptor(target, key)
    },
  }
}

/**
 * Forms can share these factories. Each field binds a component to its own
 * context on first access so `<parent.TextInput />` still edits the parent
 * when rendered inside a child field.
 */
export function createFieldComponentFactories(
  registry: ReactComponentTree | undefined,
  sharedFactories?: FieldComponentFactories,
): FieldComponentFactories {
  const entries = registry ? Object.entries(registry) : []
  if (entries.length === 0) return sharedFactories ?? new Map()

  const factories = new Map(sharedFactories)
  for (const [name, Component] of entries) {
    if (namespaceSymbol in Component) {
      const nested = createFieldComponentFactories(Component)
      factories.set(
        name,
        (owner) => new Proxy({}, createFieldProxyHandler(nested, owner)),
      )
    } else {
      factories.set(name, (owner) => bindFieldComponent(name, Component, owner))
    }
  }
  return factories
}

/**
 * Each mounted field keeps its context and component cache across resets
 * and name changes. The context supplies the new field API without changing
 * the component type, so React preserves focus and local state.
 *
 * We currently make N contexts for N fields, but it seems better for performance?
 * Not what I expected, but oh well. Should not have an impact on HMR surprisingly.
 */
export function createFieldBindings(factories: FieldComponentFactories): {
  OwnerContext: FieldOwnerContext
  handler: ProxyHandler<object>
} {
  const OwnerContext = React.createContext<AnyInternalFieldApi | null>(null)
  return {
    OwnerContext,
    handler: createFieldProxyHandler(factories, OwnerContext),
  }
}
