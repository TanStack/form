import { useEffect, useLayoutEffect } from 'react'
import type { Merge } from '@tanstack/form-core/internals'
import type { RegisteredFields } from './AppForm/helpers/fieldComponent.lib'
import type { AnyReactFormComponentMap } from './AppForm/componentMap.public'

export const useIsomorphicLayoutEffect =
  typeof window === 'undefined' ? useEffect : useLayoutEffect

export type StringKeys<T> = keyof T & string

/**
 * Similar to `Omit`, but preserves union props.
 */
export type OmitProps<TProps, TKey extends PropertyKey> = TProps extends unknown
  ? Omit<TProps, TKey>
  : never

export type WithLocalFields<TComponents, TLocalFields> =
  TComponents extends AnyReactFormComponentMap
    ? [TLocalFields] extends [undefined]
      ? TComponents
      : {
          formComponents: TComponents['formComponents']
          fieldComponents: Merge<
            TComponents['fieldComponents'],
            RegisteredFields<TLocalFields>
          >
        }
    : TComponents
