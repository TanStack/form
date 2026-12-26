import type { OmitProps } from '../../utils.lib'

declare const fieldComponentSymbol: unique symbol

export const fieldNamespaceSymbol = Symbol('TanStackForm.FieldNamespace')

export type FieldComponentMode = 'strict' | 'loose'

export type FieldComponentBrand<
  TMode extends FieldComponentMode,
  TValue,
  TKey extends PropertyKey = never,
> = {
  readonly [fieldComponentSymbol]: {
    mode: TMode
    value: TValue
    key: TKey
  }
}

export type FieldComponentMetadataOf<T> = symbol extends keyof T
  ? unknown
  : typeof fieldComponentSymbol extends keyof T
    ? NonNullable<T[typeof fieldComponentSymbol]>
    : unknown

export type BoundFieldProps<TProps, TKey extends PropertyKey> = OmitProps<
  TProps,
  TKey | typeof fieldComponentSymbol
>
