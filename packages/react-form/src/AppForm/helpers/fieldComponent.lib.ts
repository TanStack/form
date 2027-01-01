import type { FormField, ReadonlyFormField } from '@tanstack/form-core'
import type { FunctionComponent } from 'react'
import type {
  ComponentNamespace,
  ReactComponentTree,
} from '../componentMap.public'

declare const fieldComponentSymbol: unique symbol

export const namespaceSymbol = Symbol('TanStackForm.ComponentNamespace')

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

type FieldComponentMetadataOf<T> = symbol extends keyof T
  ? unknown
  : typeof fieldComponentSymbol extends keyof T
    ? NonNullable<T[typeof fieldComponentSymbol]>
    : unknown

export type BoundFieldProps<TProps, TKey extends PropertyKey> = Omit<
  TProps,
  TKey | typeof fieldComponentSymbol
>

export type FieldComponentTree = {
  readonly [name: string]:
    ReactComponentTree[string] | Registration<string, any> | FieldComponentTree
}

// A component can only require what a field with these read and write types supplies.
// Keep invalid union members visible when checking the selected prop.
// A clanker might be tempted to write `FormField<string> & { form: { ... }}` or the like.
// We're reconstructing the prop type, then checking if it still extends the original TField.

// `false` is needed in case we're dealing with unions, otherwise we'd get Correct | never -> Correct
export type FieldBounds<TField, TProps = unknown> =
  TField extends ReadonlyFormField<infer TRead>
    ? TField extends FormField<TRead, infer TWrite>
      ? FormField<TRead, TWrite> extends TField
        ? { read: TRead; write: TWrite; props: TProps }
        : false
      : ReadonlyFormField<TRead> extends TField
        ? { read: TRead; write: never; props: TProps }
        : false
    : false

type PreparedContract<TProps, TKey extends PropertyKey> = TProps extends unknown
  ? TKey extends keyof TProps
    ? FieldBounds<NonNullable<TProps[TKey]>, BoundFieldProps<TProps, TKey>>
    : never
  : never

// Contracts must be invariant, otherwise someone might
// override entries with something incompatible
export interface Registration<TKind, in out TContract> {
  readonly kind: TKind
  readonly contract: TContract
}

export type RegisterComponent<TComponent> =
  TComponent extends ComponentNamespace<infer TTree>
    ? RegisteredFields<TTree>
    : TComponent extends FunctionComponent<infer TProps>
      ? FieldComponentMetadataOf<TProps> extends infer TMetadata extends {
          key: PropertyKey
        }
        ? TMetadata extends GenericFieldComponentMetadata<unknown, PropertyKey>
          ? Registration<'generic', TMetadata>
          : Registration<'prepared', PreparedContract<TProps, TMetadata['key']>>
        : Registration<'direct', TComponent>
      : never

export type RegisteredFields<TComponents> = {
  [K in keyof TComponents as K extends symbol ? never : K]: string extends K
    ? TComponents[K]
    : RegisterComponent<TComponents[K]>
}
