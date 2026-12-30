import type { OmitProps } from '../../utils.lib'

declare const fieldComponentSymbol: unique symbol

export const fieldNamespaceSymbol = Symbol('TanStackForm.FieldNamespace')

export interface GenericFieldComponentMetadata<
  TBinding,
  TKey extends PropertyKey,
> {
  binding: TBinding
  key: TKey
}

type PreparedFieldProps<TProps, TMetadata, TMarker> =
  TMarker extends typeof fieldComponentSymbol
    ? TProps & { readonly [fieldComponentSymbol]?: TMetadata }
    : never

// Things like React.memo drop the component but keep the props.
// the default of `never` makes sure direct calls doesn't change the props
// shape.
type FieldPropsForInference<TProps, TMetadata, TResult> = <
  TMarker extends typeof fieldComponentSymbol = never,
>(
  props: PreparedFieldProps<TProps, TMetadata, TMarker>,
) => TResult

export type PreparedFieldComponent<
  TComponent extends (props: never) => unknown,
  TMetadata extends { key: PropertyKey },
> = TComponent &
  FieldPropsForInference<
    Parameters<TComponent>[0],
    TMetadata,
    ReturnType<TComponent>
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
