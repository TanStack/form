import type { DeepKeys, DeepValue, FieldApiOptions } from '@tanstack/form-core'
import type {
  Component,
  ComponentConstructorOptions,
  SvelteComponent,
} from 'svelte'

import type { SvelteComponentTree } from './AppForm/componentMap.public'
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
 * its field, and the options of that field.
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
      any,
      any,
      TFormData,
      any,
      any
    >,
    'validators' | 'listeners' | 'errorVisibility' | 'errorBoundary'
  >
>

type NamedFieldComponent<TFieldData, TNames, TFormData, TProps> = new <
  TName extends TNames & DeepKeys<TFieldData>,
>(
  options: ComponentConstructorOptions<
    FormFieldProps<TFieldData, TName, TFormData> & TProps
  >,
) => SvelteComponent

type FormFieldComponent<TFieldData, TFormData, TComponent> =
  TComponent extends ExactFieldBrand<infer TExact>
    ? NamedFieldComponent<
        TFieldData,
        ExactFieldNames<TFieldData, TExact>,
        TFormData,
        PropsOf<TComponent>
      >
    : TComponent extends AcceptsFieldBrand<infer TLoose>
      ? NamedFieldComponent<
          TFieldData,
          AcceptedFieldNames<TFieldData, TLoose>,
          TFormData,
          PropsOf<TComponent>
        >
      : never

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
type AnyFormFieldComponentTree<TFieldComponents extends SvelteComponentTree> = {
  [K in keyof TFieldComponents]: TFieldComponents[K] extends Component<any>
    ? Component<
        FormFieldProps<any, any, any> & { name: string } & PropsOf<
            TFieldComponents[K]
          >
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
    ? AnyFormFieldComponentTree<TFieldComponents>
    : FormFieldComponentTree<TFieldData, TFormData, TFieldComponents, TReserved>
