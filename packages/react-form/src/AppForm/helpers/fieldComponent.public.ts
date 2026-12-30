import { wrapField } from './helperFactories.lib'
import type { ReactFormField } from '../../types.public'
import type {
  FieldComponentNamespace,
  ReactComponentTree,
} from '../componentMap.public'
import type { ReactNode } from 'react'
import type {
  FieldComponentBrand,
  FieldComponentMode,
  GenericFieldComponentMetadata,
  LooseFieldBrand,
  StrictFieldBrand,
  ValueFieldBrand,
} from './fieldComponent.lib'

type AnyFieldComponent = (props: any) => ReactNode

type PropsOf<TComponent> = TComponent extends (props: infer TProps) => ReactNode
  ? TProps
  : never

type CheckForField<TValue, K> = unknown extends TValue
  ? never
  : NonNullable<TValue> extends ReactFormField<any>
    ? K
    : never

type FilteredValueProps<TProps> = {
  [K in keyof TProps]-?: CheckForField<TProps[K], K>
}

type FieldValuePropKeys<TProps> = FilteredValueProps<TProps>[keyof TProps]

type FieldValueFromProp<TProp> =
  TProp extends ReactFormField<infer TValue> ? TValue : never

type InferredFieldValue<TProps> = [FieldValuePropKeys<TProps>] extends [never]
  ? unknown
  : FieldValueFromProp<TProps[FieldValuePropKeys<TProps>]>

type FieldComponentValue<TExplicit, TValue, TInferredValue> =
  TExplicit extends true ? TValue : TInferredValue

type FieldComponentPropValue<TExplicit, TValue, TProp> = FieldComponentValue<
  TExplicit,
  TValue,
  FieldValueFromProp<TProp>
>

// The prop must be a field and accept the explicit or inferred value type.
type FieldInjectionConstraint<TExplicit, TValue, TProp> = [
  ReactFormField<FieldComponentPropValue<TExplicit, TValue, TProp>>,
] extends [NonNullable<TProp>]
  ? CheckForField<TProp, unknown>
  : never

type InjectableFieldPropKey<
  TProps,
  TFieldPropKey extends keyof TProps,
  TExplicit,
  TValue,
> = TFieldPropKey &
  FieldInjectionConstraint<TExplicit, TValue, TProps[TFieldPropKey]>

// Omission triggers injection. Required<Pick<...>> would also reject explicit undefined.
type WithRequiredFieldProp<TProps, TKey extends keyof TProps> = TProps &
  Record<TKey, TProps[TKey]>

// React.memo can preserve only the props, so carry the brand there too.
type PreparedFieldProps<
  TProps,
  TKey extends keyof TProps,
  TValue,
> = WithRequiredFieldProp<TProps, TKey> &
  Partial<StrictFieldBrand<TValue, TKey>>

// Keep the keys so TypeScript can map props lazily.
type PropsWithUnknownField<TProps, TKey extends keyof TProps> = {
  [K in keyof TProps]: K extends TKey ? unknown : TProps[K]
}

type LooseFieldProps<
  TProps,
  TKey extends keyof TProps,
  TFieldValue,
> = PropsWithUnknownField<TProps, TKey> &
  Record<
    TKey,
    ReactFormField<TFieldValue> | Extract<TProps[TKey], null | undefined>
  >

// Infer the narrower value from the explicit field while keeping the
// registered value type for matching components on a field.
type LooseFieldComponent<TProps, TKey extends keyof TProps, TValue> = <
  TFieldValue extends TValue,
>(
  props: LooseFieldProps<TProps, TKey, TFieldValue> &
    Partial<LooseFieldBrand<TValue, TKey>>,
) => ReactNode

type PreparedFieldComponent<
  TMode extends FieldComponentMode,
  TComponent extends AnyFieldComponent,
  TValue,
  TKey extends keyof PropsOf<TComponent>,
> = [TKey] extends [never]
  ? NoInfer<TComponent>
  : TMode extends 'loose'
    ? LooseFieldComponent<PropsOf<TComponent>, TKey, TValue>
    : (
        props: PreparedFieldProps<PropsOf<TComponent>, TKey, TValue>,
      ) => ReactNode

/**
 * A component prepared by `fieldComponent.strict()` or `fieldComponent.loose()`.
 *
 * Register it in `fieldComponents` with `createFormHook`. If you set
 * `replaceProperty`, the field supplies that prop when you render the
 * component through the field. Pass the prop yourself when rendering
 * the component directly.
 *
 * @typeParam TMode - Library-managed. Do not specify explicitly.
 * @typeParam TComponent - Library-managed. Do not specify explicitly.
 * @typeParam TValue - Library-managed. Do not specify explicitly.
 * @typeParam TKey - Library-managed. Do not specify explicitly.
 */
export type FieldComponentRegistration<
  TMode extends FieldComponentMode,
  TComponent extends AnyFieldComponent,
  TValue,
  TKey extends keyof PropsOf<TComponent> = never,
> = ValueFieldBrand<TMode, TValue, TKey> &
  PreparedFieldComponent<TMode, TComponent, TValue, TKey>

interface FieldComponentWithoutPropOptions<
  TComponent extends AnyFieldComponent,
> {
  /** The React component to register. */
  component: TComponent
  replaceProperty?: never
}

interface FieldComponentWithPropOptions<
  TComponent extends AnyFieldComponent,
  TFieldPropKey extends keyof PropsOf<TComponent>,
  TValue,
  TExplicit extends boolean,
> {
  /** The React component to register. */
  component: TComponent

  /**
   * The name of the prop that the field supplies.
   * Omit this option to pass the field yourself and preserve the component's
   * original signature.
   *
   * @remarks
   * **Important:** Use a single literal name, such as `'source'`. When rendering
   * the prepared component directly, you must pass this prop even if it was
   * optional. An explicit `undefined` counts as a supplied prop.
   */
  replaceProperty: InjectableFieldPropKey<
    PropsOf<TComponent>,
    TFieldPropKey,
    TExplicit,
    TValue
  >
}

interface FieldComponentPreparer<
  TMode extends FieldComponentMode,
  TValue = never,
  TExplicit extends boolean = false,
> {
  /**
   * Prepares a component so the field supplies the prop named by `replaceProperty`.
   *
   * @typeParam TComponent - Library-managed. Do not specify explicitly.
   * @typeParam TFieldPropKey - Library-managed. Do not specify explicitly.
   */
  <
    // Give inline memo and lazy calls a field prop while inferring the component.
    TComponent extends AnyFieldComponent = (
      props: Record<string, ReactFormField<any>>,
    ) => ReactNode,
    // The default lets IDEs suggest autocompletes. Once the user picked a value,
    // it'll only evaluate that one. Lets us save lots of type instantiations.
    TFieldPropKey extends keyof PropsOf<TComponent> = FieldValuePropKeys<
      PropsOf<TComponent>
    >,
  >(
    options: FieldComponentWithPropOptions<
      TComponent,
      TFieldPropKey,
      TValue,
      TExplicit
    >,
  ): FieldComponentRegistration<
    TMode,
    TComponent,
    FieldComponentPropValue<
      TExplicit,
      TValue,
      PropsOf<TComponent>[TFieldPropKey]
    >,
    TFieldPropKey
  >

  /**
   * Preserves the component's original props and generic type parameters.
   *
   * @typeParam TComponent - Library-managed. Do not specify explicitly.
   */
  <TComponent extends AnyFieldComponent>(
    options: FieldComponentWithoutPropOptions<TComponent>,
  ): FieldComponentRegistration<
    TMode,
    TComponent,
    FieldComponentValue<
      TExplicit,
      TValue,
      InferredFieldValue<PropsOf<TComponent>>
    >
  >
}

interface FieldComponentFactory<TMode extends FieldComponentMode> {
  /**
   * Infers the value type from the component's field prop. Defaults to
   * `unknown` if the component has no field prop.
   */
  (): FieldComponentPreparer<TMode>
  /**
   * Uses the value type you specify to match the component to fields.
   *
   * @typeParam TValue - The field value type to match.
   */
  <TValue>(): FieldComponentPreparer<TMode, TValue, true>
}

type RequiredFieldKey<TProps> = {
  [K in keyof TProps]-?: TProps[K] extends ReactFormField<any>
    ? CheckForField<TProps[K], K>
    : never
}[keyof TProps] &
  string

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
> = TComponent &
  FieldComponentBrand<GenericFieldComponentMetadata<TBinding, TKey>>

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
        ) as GenericFieldComponentRegistration<TComponent, TBinding, TKey>
      }
    }
    return Base
  }
}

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
    [K in keyof PropsOf<TInput>]: K extends TKey
      ? ReactFormField<TValue>
      : never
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
  ): GenericFieldComponentRegistration<TComponent, TBinding, TKey>
}

/**
 * Helpers for preparing components to register in `createFormHook`'s
 * `fieldComponents`. Get them from `getFormHookHelpers().fieldComponent`.
 *
 * - `strict()` matches the registered value type in both directions.
 * - `loose()` also accepts fields with narrower value types.
 * - `generic()` uses the field's value type to type the other props.
 *
 * Fields with a value type of `unknown` or `any` expose all components
 * registered with `strict()` or `loose()`.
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
   *   field: ReactFormField<TValue>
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
   * @typeParam TComponent - Library-managed. Do not specify explicitly.
   * @typeParam TKey - Library-managed. Do not specify explicitly.
   *
   * @example
   * ```tsx
   * // Tie the button's value to the field's value type.
   * function Choice<T extends string>(props: {
   *   source: ReactFormField<T>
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
   * Prepares a component for fields whose value type matches the registered
   * type. Each type must be assignable to the other.
   *
   * For a component registered for `string`, these rules apply.
   *
   * - `string` is **allowed**.
   * - Narrower types like `'en' | 'fr'` are **rejected**.
   * - Broader types like `string | null` are **rejected**.
   *
   * TypeScript infers the value type from the component's field prop.
   * If the component has no field prop, the type defaults to `unknown`.
   * Use `strict<TValue>()` to specify the value type yourself.
   *
   * Set `replaceProperty` to have the field supply that prop. Omit it if
   * you prefer to pass the field yourself or need to preserve a generic
   * component's type parameters.
   *
   * @example
   * ```tsx
   * // Prepare a component for string fields.
   * function Current({ source }: { source: ReactFormField<string> }) {
   *   return <output>{source.value}</output>
   * }
   *
   * const { fieldComponent } = getFormHookHelpers()
   * const Text = fieldComponent.strict()({
   *   component: Current,
   *   replaceProperty: 'source',
   * })
   * const { useAppForm } = createFormHook({ fieldComponents: { Text } })
   *
   * // Render through the field or pass the field directly.
   * const name = (
   *   <form.Field name="name">
   *     {(field) => (
   *       <>
   *         <field.Text />
   *         <Text source={field} />
   *       </>
   *     )}
   *   </form.Field>
   * )
   * ```
   */
  strict: FieldComponentFactory<'strict'>

  /**
   * Prepares a component for fields whose values are assignable to the
   * registered type.
   *
   * For a component registered for `string`, these rules apply.
   *
   * - `string` is **allowed**.
   * - Narrower types like `'en' | 'fr'` are **allowed**.
   * - Broader types like `string | null` are **rejected**.
   *
   * TypeScript infers the value type from the component's field prop.
   * If the component has no field prop, the type defaults to `unknown`.
   * Use `loose<TValue>()` to specify the value type yourself.
   *
   * Set `replaceProperty` to have the field supply that prop. Omit it if
   * you prefer to pass the field yourself or need to preserve a generic
   * component's type parameters.
   *
   * @remarks
   * **Important:** A component that writes any `string` could set a value
   * outside `'en' | 'fr'`. Use `strict()` to exclude narrower fields or
   * `generic()` to constrain other props to the field's value type.
   *
   * @example
   * ```tsx
   * function Length({ field }: { field: ReactFormField<string> }) {
   *   return <output>{field.value.length}</output>
   * }
   *
   * const { fieldComponent } = getFormHookHelpers()
   * const TextLength = fieldComponent.loose()({
   *   component: Length,
   *   replaceProperty: 'field',
   * })
   * ```
   */
  loose: FieldComponentFactory<'loose'>

  /**
   * Groups components under a shared name on the field. Call `namespace`
   * at each level of a nested group.
   *
   * @typeParam TTree - Library-managed. Do not specify explicitly.
   *
   * @example
   * ```tsx
   * const { fieldComponent } = getFormHookHelpers()
   * const { useAppForm } = createFormHook({
   *   fieldComponents: {
   *     text: fieldComponent.namespace({
   *       Hint: ({ message }: { message: string }) => <small>{message}</small>,
   *     }),
   *   },
   * })
   *
   * // Render <field.text.Hint message="Required" /> inside the field.
   * ```
   */
  namespace<const TTree extends ReactComponentTree>(
    tree: TTree,
  ): FieldComponentNamespace<TTree>
}
