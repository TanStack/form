import { wrapField } from './helperFactories.lib'
import type { StringKeys } from '../../utils.lib'
import type { FormField, ReadonlyFormField } from '@tanstack/form-core'
import type { ReactNode } from 'react'
import type {
  FieldBounds,
  GenericFieldComponentMetadata,
  PreparedFieldComponent,
} from './fieldComponent.lib'

type AnyFieldComponent = (props: any) => ReactNode

type PropsOf<TComponent> = TComponent extends (props: infer TProps) => ReactNode
  ? TProps
  : never

type IsFieldProp<T> = unknown extends T
  ? false
  : [NonNullable<T>] extends [never]
    ? false
    : false extends FieldBounds<NonNullable<T>>
      ? false
      : true

// Check props branches separately so a missing or invalid prop cannot
// disappear when TypeScript combines the prop types.
type InvalidFieldBranch<TProps, TKey extends string> = TProps extends unknown
  ? TKey extends keyof TProps
    ? IsFieldProp<TProps[TKey]> extends true
      ? never
      : TKey
    : TKey
  : never

type FieldKeys<TProps> = {
  [K in StringKeys<TProps>]-?: [InvalidFieldBranch<TProps, K>] extends [never]
    ? K
    : never
}[StringKeys<TProps>]

/**
 * A component prepared by `fieldComponent.create()`. Direct calls retain the
 * original props. When registered, the field supplies the selected prop.
 *
 * @typeParam TComponent - Library-managed. Do not specify explicitly.
 * @typeParam TKey - Library-managed. Do not specify explicitly.
 */
export type FieldComponentRegistration<
  TComponent extends AnyFieldComponent,
  TKey extends string,
> = PreparedFieldComponent<TComponent, { key: TKey }>

type FieldValueFromProp<TProp> =
  TProp extends ReadonlyFormField<infer TValue> ? TValue : never

type RequiredFieldKey<TProps> = {
  [K in StringKeys<TProps>]-?: TProps[K] extends ReadonlyFormField
    ? IsFieldProp<TProps[K]> extends true
      ? K
      : never
    : never
}[StringKeys<TProps>]

type FieldBindingOptions<TComponent, TKey> = {
  /**
   * The generic React component to register.
   */
  readonly component: TComponent

  /**
   * The name of the required prop that receives the field.
   */
  readonly replaceProperty: TKey
}

/**
 * A generic component returned by `createComponent()`.
 *
 * Register it in `fieldComponents` with `createFormHook` so each field's
 * value type determines the types of the remaining props. When rendering
 * the component directly, pass the field prop yourself.
 *
 * @typeParam TComponent - Library-managed. Do not specify explicitly.
 * @typeParam TBinding - Library-managed. Do not specify explicitly.
 * @typeParam TKey - Library-managed. Do not specify explicitly.
 */
export type GenericFieldComponentRegistration<
  TComponent extends AnyFieldComponent,
  TBinding,
  TKey extends PropertyKey,
> = PreparedFieldComponent<
  TComponent,
  GenericFieldComponentMetadata<TBinding, TKey>
>

/**
 * Describes how a generic component's props depend on the field value type.
 *
 * Extend the class returned by `fieldComponent.generic()` and declare
 * `component` using `this['value']` for the field's value type.
 *
 * @typeParam TValue - Library-managed. Do not specify explicitly.
 * @typeParam TComponent - Library-managed. Do not specify explicitly.
 */
export abstract class FieldComponentSpecialization<
  TValue,
  TComponent extends AnyFieldComponent = AnyFieldComponent,
> {
  constructor(protected readonly input: TComponent) {}

  /**
   * Use `this['value']` to refer to the field's value type in the subclass.
   */
  declare readonly value: TValue

  /**
   * Use `component = this.define(this.input<this['value']>)` when the
   * field value is the component's only type parameter.
   */
  protected define<TProps, TResult>(
    component: (props: TProps) => TResult,
  ): (props: TProps) => TResult {
    // Infer props and return type separately so TypeScript 7 narrows named props.
    // https://github.com/microsoft/TypeScript/issues/66122
    return component
  }

  /**
   * Declare the specialized component including its field prop, or the
   * signature callers use after the field has been supplied.
   */
  abstract component: (props: never) => ReactNode

  /**
   * Creates a base class for a generic component whose required field
   * prop is named by `replaceProperty`. See {@link FieldComponentHelper.generic}
   * for an example.
   *
   * @typeParam TComponent - Library-managed. Do not specify explicitly.
   * @typeParam TKey - Library-managed. Do not specify explicitly.
   */
  static generic<
    TComponent extends AnyFieldComponent,
    TKey extends RequiredFieldKey<PropsOf<TComponent>>,
  >({
    component,
    replaceProperty,
  }: FieldBindingOptions<TComponent, TKey>): GenericFieldComponentBase<
    TComponent,
    TKey
  > {
    abstract class Base extends FieldComponentSpecialization<
      FieldValueFromProp<PropsOf<TComponent>[TKey]>,
      TComponent
    > {
      constructor() {
        super(component)
      }

      static createComponent<
        TBinding extends FieldComponentSpecialization<unknown>,
      >(this: new () => TBinding) {
        return wrapField(
          component,
          replaceProperty,
        ) as FieldComponentFromDefinition<TBinding, TKey>
      }
    }
    return Base
  }
}

/**
 * The component created by a generic field definition. Inferring the input
 * from the definition lets emitted declarations reference the definition
 * without naming the input component's private props.
 */
export type FieldComponentFromDefinition<
  TBinding extends FieldComponentSpecialization<unknown>,
  TKey extends PropertyKey,
> = GenericFieldComponentRegistration<
  TBinding extends FieldComponentSpecialization<unknown, infer TComponent>
    ? TComponent
    : never,
  TBinding,
  TKey
>

// A definition with fixed props can intentionally target just one field type.
// If specializing changes the signature, the input must accept the same
// specialization of the injected field. Ignore the other props for this check.
type CheckFieldSpecialization<
  TInput extends AnyFieldComponent,
  TKey extends PropertyKey,
  TBinding extends FieldComponentSpecialization<unknown>,
  TNarrow = (TBinding & { readonly value: never })['component'],
> =
  TInput extends <TValue extends TBinding['value']>(props: {
    [K in keyof PropsOf<TInput>]: K extends TKey ? FormField<TValue> : never
  }) => ReactNode
    ? unknown
    : [TBinding['component'], TNarrow] extends [TNarrow, TBinding['component']]
      ? unknown
      : `The ${TKey & string} prop must use the same value type parameter as the other props`

/**
 * The base class returned by `fieldComponent.generic()`.
 *
 * Declare `component` in a subclass, then call `createComponent()` on
 * that subclass to prepare the component for registration.
 *
 * @typeParam TComponent - Library-managed. Do not specify explicitly.
 * @typeParam TKey - Library-managed. Do not specify explicitly.
 */
export type GenericFieldComponentBase<
  TComponent extends AnyFieldComponent,
  TKey extends keyof PropsOf<TComponent>,
> = (abstract new () => FieldComponentSpecialization<
  FieldValueFromProp<PropsOf<TComponent>[TKey]>,
  TComponent
>) & {
  /**
   * Creates the component to register in `createFormHook`'s `fieldComponents`.
   *
   * @typeParam TBinding - Library-managed. Do not specify explicitly.
   */
  createComponent<TBinding extends FieldComponentSpecialization<unknown>>(
    this: (new () => TBinding) &
      CheckFieldSpecialization<TComponent, TKey, TBinding>,
  ): FieldComponentFromDefinition<TBinding, TKey>
}

/**
 * Helpers for preparing components to register in `createFormHook`'s
 * `fieldComponents`. Get them from `getFormHookHelpers().fieldComponent`.
 *
 * Use `create()` to supply a field prop or `generic()` when other props depend
 * on the field value type. Register components that need no injection directly.
 *
 * @remarks
 * **Important:** Render a component accessed through a field below the
 * React field that supplied it. To render it elsewhere, use the prepared
 * component directly and pass the field prop yourself.
 */
export interface FieldComponentHelper {
  /**
   * Use this when a component's other props depend on the field's value type.
   * In the example below, a field of type `'en' | 'fr'` limits the button's
   * `value` prop to those two strings.
   *
   * Set `replaceProperty` to the name of the required field prop.
   *
   * For multiple type parameters, declare the props callers pass on a field
   * in a base interface. Extend it with the field prop for the standalone
   * component. Use the base interface in the definition so each JSX call
   * infers the remaining type parameters.
   *
   * @example
   * ```tsx
   * interface SelectProps<TValue, Label> {
   *   options: ReadonlyArray<{ value: NoInfer<TValue>; label: Label }>
   *   renderLabel: (label: Label) => ReactNode
   * }
   *
   * interface FormSelectProps<TValue, Label> extends SelectProps<TValue, Label> {
   *   field: FormField<TValue>
   * }
   *
   * function FormSelect<TValue extends string, Label>(props: FormSelectProps<TValue, Label>) {
   *   const selected = props.options.find(option => option.value === props.field.value)
   *   return selected ? props.renderLabel(selected.label) : null
   * }
   *
   * class SelectDefinition extends fieldComponent.generic({
   *   component: FormSelect,
   *   replaceProperty: 'field',
   * }) {
   *   declare component: <Label>(
   *     props: SelectProps<this['value'], Label>,
   *   ) => ReactNode
   * }
   * const Select = SelectDefinition.createComponent()
   * ```
   *
   * @remarks
   * For a component with only a field value parameter, use `this.define`.
   * You can reuse the class body from the example unchanged.
   *
   * When exporting the created component, also export the definition as a type
   * so TypeScript can emit declarations for form hooks in other files.
   *
   * @typeParam TComponent - Library-managed. Do not specify explicitly.
   * @typeParam TKey - Library-managed. Do not specify explicitly.
   *
   * @example
   * ```tsx
   * // Tie the button's value to the field's value type.
   * function Choice<T extends string>(props: {
   *   source: FormField<T>
   *   value: T
   * }) {
   *   return (
   *     <button type="button" onClick={() => props.source.handleChange(props.value)}>
   *       {props.value}
   *     </button>
   *   )
   * }
   *
   * // Register the component with the form.
   * const { fieldComponent } = getFormHookHelpers()
   * class ChoiceDefinition extends fieldComponent.generic({
   *   component: Choice,
   *   replaceProperty: 'source',
   * }) {
   *   component = this.define(this.input<this['value']>)
   * }
   *
   * const { useAppForm } = createFormHook({
   *   fieldComponents: { Choice: ChoiceDefinition.createComponent() },
   * })
   * ```
   */
  generic: typeof FieldComponentSpecialization.generic

  /**
   * Prepares a component for registration in `fieldComponents`. Choose a single
   * field prop by name, even when the prop is named `field`. Other props remain
   * the caller's responsibility.
   *
   * Use `ReadonlyFormField` or `FormField` to specify what the component can
   * read and write. Use a field group if it requires other fields on the form.
   *
   * @example
   * ```tsx
   * function Length({ source }: { source: ReadonlyFormField<string> }) {
   *   return <output>{source.value.length}</output>
   * }
   *
   * const { fieldComponent } = getFormHookHelpers()
   * const TextLength = fieldComponent.create({
   *   component: Length,
   *   replaceProperty: 'source',
   * })
   * ```
   *
   * @typeParam TComponent - Library-managed. Do not specify explicitly.
   * @typeParam TKey - Library-managed. Do not specify explicitly.
   */
  create<
    // Allow inline memo and lazy calls while TypeScript infers their props.
    TComponent extends AnyFieldComponent = (
      props: Record<string, ReadonlyFormField>,
    ) => ReactNode,
    const TKey extends StringKeys<PropsOf<TComponent>> = FieldKeys<
      PropsOf<TComponent>
    >,
  >(options: {
    component: TComponent
    replaceProperty: TKey &
      ([InvalidFieldBranch<PropsOf<TComponent>, TKey>] extends [never]
        ? unknown
        : never)
  }): NoInfer<FieldComponentRegistration<TComponent, TKey>>
}
