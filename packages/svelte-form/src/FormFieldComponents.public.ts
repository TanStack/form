import type {
  DeepKeys,
  DeepValue,
  FieldApiOptions,
  FieldValidators,
} from '@tanstack/form-core'
import type {
  Component,
  ComponentConstructorOptions,
  ComponentInternals,
  SvelteComponent,
} from 'svelte'

import type { SvelteComponentTree } from './AppForm/componentMap.public'
import type { ComponentExports } from './utils.lib'
import type {
  AcceptsFieldBrand,
  ExactFieldBrand,
} from './AppForm/fieldComponent.lib'

type PropsOf<TComponent> =
  TComponent extends Component<infer TProps> ? TProps : never

/** The names of `TData` whose value is exactly `TValue`. */
type ExactFieldNames<TData, TValue> = {
  [TName in DeepKeys<TData>]: [DeepValue<TData, TName>] extends [TValue]
    ? [TValue] extends [DeepValue<TData, TName>]
      ? TName
      : never
    : never
}[DeepKeys<TData>]

/** The names of `TData` whose value is one of `TValue`. */
type AcceptedFieldNames<TData, TValue> = {
  [TName in DeepKeys<TData>]: [DeepValue<TData, TName>] extends [TValue]
    ? TName
    : never
}[DeepKeys<TData>]

/**
 * The props a field component takes where the form renders it: the `name` of
 * its field, and the options of that field. The component gets these props
 * too.
 */
export type FormFieldProps<
  TFieldData,
  TName extends DeepKeys<TFieldData>,
  TFormData,
> = { name: TName } & Partial<
  Pick<
    FieldApiOptions<
      TFieldData,
      TName,
      DeepValue<TFieldData, TName>,
      FieldValidators<TFieldData, DeepValue<TFieldData, TName>, TFormData, any>,
      any,
      TFormData,
      any,
      any
    >,
    'validators' | 'listeners' | 'errorVisibility' | 'errorBoundary'
  >
>

// Typed like a generic Svelte component: a class for markup, and a function
// for `mount` and `ComponentProps`, which use the constraint of `TName`.
type NamedFieldComponent<TFieldData, TNames, TFormData, TComponent> = {
  new <TName extends TNames & DeepKeys<TFieldData>>(
    options: ComponentConstructorOptions<
      FormFieldProps<TFieldData, TName, TFormData> & PropsOf<TComponent>
    >,
  ): SvelteComponent & ComponentExports<TComponent>
  <TName extends TNames & DeepKeys<TFieldData>>(
    this: void,
    internals: ComponentInternals,
    props: FormFieldProps<TFieldData, TName, TFormData> & PropsOf<TComponent>,
  ): ComponentExports<TComponent>
}

type FormFieldComponent<TFieldData, TFormData, TComponent> =
  TComponent extends ExactFieldBrand<infer TExact>
    ? NamedFieldComponent<
        TFieldData,
        ExactFieldNames<TFieldData, TExact>,
        TFormData,
        TComponent
      >
    : TComponent extends AcceptsFieldBrand<infer TLoose>
      ? NamedFieldComponent<
          TFieldData,
          AcceptedFieldNames<TFieldData, TLoose>,
          TFormData,
          TComponent
        >
      : // A component without a brand fits any field.
        NamedFieldComponent<
          TFieldData,
          DeepKeys<TFieldData>,
          TFormData,
          TComponent
        >

type FormFieldComponentEntry<TFieldData, TFormData, TEntry> =
  TEntry extends Component<any>
    ? FormFieldComponent<TFieldData, TFormData, TEntry>
    : TEntry extends SvelteComponentTree
      ? FormFieldComponentTree<TFieldData, TFormData, TEntry, unknown>
      : never

type FormFieldComponentTree<
  TFieldData,
  TFormData,
  TFieldComponents extends SvelteComponentTree,
  TReserved,
> = {
  [
    K in keyof TFieldComponents as K extends keyof TReserved
      ? never
      : [
            FormFieldComponentEntry<TFieldData, TFormData, TFieldComponents[K]>,
          ] extends [never]
        ? never
        : K
  ]: FormFieldComponentEntry<TFieldData, TFormData, TFieldComponents[K]>
}

// A form of unknown values, such as `SvelteForm<typeof appFormOptions>`,
// can't check names, and filtering by them would never end.
type AnyFormFieldComponentTree<
  TFieldComponents extends SvelteComponentTree,
  TReserved = unknown,
> = {
  [
    K in keyof TFieldComponents as K extends keyof TReserved ? never : K
  ]: TFieldComponents[K] extends Component<any>
    ? Component<
        FormFieldProps<any, any, any> & { name: string } & PropsOf<
            TFieldComponents[K]
          >,
        ComponentExports<TFieldComponents[K]>
      >
    : TFieldComponents[K] extends SvelteComponentTree
      ? AnyFormFieldComponentTree<TFieldComponents[K]>
      : never
}

/**
 * The registered field components on a form or a form group, which take the
 * `name` of their field: `<form.TextField name="title" label="Title" />`. A
 * name only fits a component whose value type the field has. Namespaces stay:
 * `<form.inputs.TextField name="title" />`. Keys of the form API itself, such
 * as `Field`, are left out.
 */
export type FormFieldComponents<
  TFieldData,
  TFormData,
  TFieldComponents extends SvelteComponentTree,
  TReserved,
> = string extends keyof TFieldComponents
  ? unknown
  : unknown extends TFieldData
    ? AnyFormFieldComponentTree<TFieldComponents, TReserved>
    : FormFieldComponentTree<TFieldData, TFormData, TFieldComponents, TReserved>
