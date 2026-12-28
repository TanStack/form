import type { OmitProps } from '../../utils.lib'

declare const fieldComponentSymbol: unique symbol

export const fieldNamespaceSymbol = Symbol('TanStackForm.FieldNamespace')

export type FieldComponentMode = 'strict' | 'loose'

export interface GenericFieldComponentMetadata<
  TBinding,
  TKey extends PropertyKey,
> {
  mode: 'generic'
  binding: TBinding
  key: TKey
}

type FieldComponentMetadata =
  | { mode: FieldComponentMode; value: unknown; key: PropertyKey }
  | GenericFieldComponentMetadata<unknown, PropertyKey>

export interface FieldComponentBrand<TMetadata extends FieldComponentMetadata> {
  readonly [fieldComponentSymbol]: TMetadata
}

export type ValueFieldBrand<
  TMode extends FieldComponentMode,
  TValue,
  TKey extends PropertyKey,
> = FieldComponentBrand<{ mode: TMode; value: TValue; key: TKey }>

export type StrictFieldBrand<
  TValue,
  TKey extends PropertyKey,
> = ValueFieldBrand<'strict', TValue, TKey>

export type LooseFieldBrand<TValue, TKey extends PropertyKey> = ValueFieldBrand<
  'loose',
  TValue,
  TKey
>

export type FieldComponentMetadataOf<T> = symbol extends keyof T
  ? unknown
  : typeof fieldComponentSymbol extends keyof T
    ? NonNullable<T[typeof fieldComponentSymbol]>
    : unknown

export type BoundFieldProps<TProps, TKey extends PropertyKey> = OmitProps<
  TProps,
  TKey | typeof fieldComponentSymbol
>
