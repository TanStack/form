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
  Snippet,
  SvelteComponent,
} from 'svelte'

import type { SvelteComponentTree } from './AppForm/componentMap.public'
import type { ComponentExports, NotUnion } from './utils.lib'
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

/** The value of one option of a field: an item of an array field. */
type OptionValue<TValue> =
  TValue extends ReadonlyArray<infer TItem> ? TItem : TValue

/**
 * The option of a component: an item of its `options` prop that has a `value`.
 * Other options, such as plain strings, stay as the component declares them.
 */
type OptionOf<TProps> = 'options' extends keyof TProps
  ? NonNullable<TProps['options' & keyof TProps]> extends ReadonlyArray<
      infer TOption
    >
    ? TOption extends { readonly value: unknown }
      ? TOption
      : never
    : never
  : never

/**
 * A prop that holds the component's own option takes the caller's option
 * instead: the options, sections of options such as `groups`, and snippets
 * over an option.
 */
type WithFieldOption<TProp, TOption, TFieldOption> = 0 extends 1 & TProp
  ? // A prop of `any` holds anything, not an option.
    TProp
  : [TProp] extends [TOption]
    ? [TOption] extends [TProp]
      ? TFieldOption
      : TProp
    : // Checks each member too, such as the option of `string | Option`.
      TProp extends TOption
      ? [TOption] extends [TProp]
        ? TFieldOption
        : TProp
      : TProp extends Snippet<infer TArgs extends Array<unknown>>
        ? Snippet<{
            [I in keyof TArgs]: WithFieldOption<TArgs[I], TOption, TFieldOption>
          }>
        : TProp extends ReadonlyArray<unknown>
          ? // Maps the items, so a tuple keeps its positions and length.
            {
              [I in keyof TProp]: WithFieldOption<
                TProp[I],
                TOption,
                TFieldOption
              >
            }
          : // A section of options, whose `options` may be optional and may
            // also hold other items, such as strings.
            'options' extends keyof TProp
            ? NonNullable<TProp['options']> extends ReadonlyArray<infer TItem>
              ? [TOption] extends [TItem]
                ? {
                    [K in keyof TProp]: WithFieldOption<
                      TProp[K],
                      TOption,
                      TFieldOption
                    >
                  }
                : TProp
              : TProp
            : TProp

type WithFieldOptions<TProps, TOption, TFieldOption> = {
  [K in keyof TProps]: WithFieldOption<TProps[K], TOption, TFieldOption>
}

// Typed like a generic Svelte component: a class for markup, and a function
// for `mount` and `ComponentProps`, which use the constraints of its generics.
type NamedFieldComponent<
  TFieldData,
  TNames,
  TFormData,
  TComponent,
  TProps = PropsOf<TComponent>,
> = [OptionOf<TProps>] extends [never]
  ? {
      new <TName extends TNames & DeepKeys<TFieldData>>(
        options: ComponentConstructorOptions<
          FormFieldProps<TFieldData, TName, TFormData> & TProps
        >,
      ): SvelteComponent & ComponentExports<TComponent>
      <TName extends TNames & DeepKeys<TFieldData>>(
        this: void,
        internals: ComponentInternals,
        props: FormFieldProps<TFieldData, TName, TFormData> & TProps,
      ): ComponentExports<TComponent>
    }
  : // The options of a component hold values of the field it renders. They
    // stay generic, so its props read the caller's options with all their keys.
    // A union of names is rejected, as the options must fit one field.
    {
      new <
        TName extends TNames & DeepKeys<TFieldData>,
        TFieldOption extends OptionOf<TProps> & {
          readonly value: OptionValue<DeepValue<TFieldData, TName>>
        },
      >(
        options: ComponentConstructorOptions<
          FormFieldProps<TFieldData, TName, TFormData> & {
            name: NotUnion<TName>
          } & WithFieldOptions<TProps, OptionOf<TProps>, TFieldOption>
        >,
      ): SvelteComponent & ComponentExports<TComponent>
      <
        TName extends TNames & DeepKeys<TFieldData>,
        TFieldOption extends OptionOf<TProps> & {
          readonly value: OptionValue<DeepValue<TFieldData, TName>>
        },
      >(
        this: void,
        internals: ComponentInternals,
        props: FormFieldProps<TFieldData, TName, TFormData> & {
          name: NotUnion<TName>
        } & WithFieldOptions<TProps, OptionOf<TProps>, TFieldOption>,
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
 * name only fits a component whose value type the field has, and a component
 * with `options` takes options whose `value` the field holds. Namespaces stay:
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
