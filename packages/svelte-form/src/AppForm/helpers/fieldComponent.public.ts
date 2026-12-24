import type { Component, ComponentProps } from 'svelte'
import type { SvelteFormField } from '../../types.public.js'
import type {
  AcceptsFieldBrand,
  ExactFieldBrand,
} from './fieldComponent.lib.js'
import type { ComponentExports, NotUnion } from '../../utils.lib.js'

type FieldComponentMode = 'strict' | 'loose'

type FieldBrand<
  TMode extends FieldComponentMode,
  TValue,
> = TMode extends 'strict' ? ExactFieldBrand<TValue> : AcceptsFieldBrand<TValue>

type AnyFieldComponent = Component<any>

type PropsOf<TComponent extends AnyFieldComponent> = ComponentProps<TComponent>

type CheckForField<TValue, K> = unknown extends TValue
  ? never
  : // Null-only props, such as `placeholder: null`, are not field props.
    [NonNullable<TValue>] extends [never]
    ? never
    : NonNullable<TValue> extends SvelteFormField<any>
      ? K
      : never

type FilteredValueProps<TProps> = {
  [K in keyof TProps]-?: CheckForField<TProps[K], K>
}

type FieldValuePropKeys<TProps> = FilteredValueProps<TProps>[keyof TProps]

type FieldValueFromProp<TProp> =
  TProp extends SvelteFormField<infer TValue> ? TValue : never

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

// Users might explicitly specify T, or we infer. So
// we intersect with unknown or never to make sure that
// T agrees with the field being specified.
type FieldInjectionConstraint<TExplicit, TValue, TProp> = [
  SvelteFormField<FieldComponentPropValue<TExplicit, TValue, TProp>>,
] extends [NonNullable<TProp>]
  ? unknown
  : never

type InjectableFieldPropKey<
  TProps,
  TFieldPropKey extends keyof TProps,
  TExplicit,
  TValue,
> = TFieldPropKey &
  CheckForField<TProps[TFieldPropKey], TFieldPropKey> &
  FieldInjectionConstraint<TExplicit, TValue, TProps[TFieldPropKey]> &
  NotUnion<TFieldPropKey>

type PreservedFieldComponent<
  TMode extends FieldComponentMode,
  TComponent extends AnyFieldComponent,
  TValue,
> = NoInfer<TComponent> & FieldBrand<TMode, TValue>

// Keeps only the prop variants whose field prop accepts the injected field.
type PropsWithoutField<
  TProps,
  TFieldPropKey extends PropertyKey,
  TValue,
> = TProps extends unknown
  ? [SvelteFormField<TValue>] extends [
      NonNullable<TProps[TFieldPropKey & keyof TProps]>,
    ]
    ? Omit<TProps, TFieldPropKey>
    : never
  : never

type InjectedFieldComponent<
  TMode extends FieldComponentMode,
  TComponent extends AnyFieldComponent,
  TFieldPropKey extends keyof PropsOf<TComponent>,
  TValue,
> = Component<
  PropsWithoutField<PropsOf<TComponent>, TFieldPropKey, TValue>,
  ComponentExports<TComponent>
> &
  FieldBrand<TMode, TValue>

/**
 * Options for a field component that keeps all its props.
 *
 * @typeParam TComponent - Library-managed. Do not specify explicitly.
 */
interface FieldComponentWithoutPropOptions<
  TComponent extends AnyFieldComponent,
> {
  /** The Svelte component to prepare for registration. */
  component: TComponent
  /**
   * The name of the prop that receives the current field.
   *
   * When set, the prepared component no longer accepts that prop.
   * If you omit `replaceProperty`, the component keeps all its original props.
   */
  replaceProperty?: never
}

/**
 * Options for a component that receives the current field through a prop.
 *
 * @typeParam TComponent - Library-managed. Do not specify explicitly.
 * @typeParam TFieldPropKey - Library-managed. Do not specify explicitly.
 * @typeParam TValue - Library-managed. Do not specify explicitly.
 * @typeParam TExplicit - Library-managed. Do not specify explicitly.
 */
interface FieldComponentWithPropOptions<
  TComponent extends AnyFieldComponent,
  TFieldPropKey extends keyof PropsOf<TComponent>,
  TValue,
  TExplicit extends boolean,
> {
  /** The Svelte component to prepare for registration. */
  component: TComponent
  /**
   * The name of the prop that receives the current field.
   *
   * When set, the prepared component no longer accepts that prop.
   * If you omit `replaceProperty`, the component keeps all its original props.
   */
  replaceProperty: InjectableFieldPropKey<
    PropsOf<TComponent>,
    TFieldPropKey,
    TExplicit,
    TValue
  >
}

/**
 * Prepares a component for registration in `fieldComponents`.
 *
 * @typeParam TMode - Library-managed. Do not specify explicitly.
 * @typeParam TValue - Library-managed. Do not specify explicitly.
 * @typeParam TExplicit - Library-managed. Do not specify explicitly.
 */
interface FieldComponentPreparer<
  TMode extends FieldComponentMode,
  TValue = never,
  TExplicit extends boolean = false,
> {
  /**
   * Supplies the current field to the prop named by `replaceProperty`.
   * Unless you specify a value type, TypeScript infers it from that prop.
   *
   * @typeParam TComponent - Library-managed. Do not specify explicitly.
   * @typeParam TFieldPropKey - Library-managed. Do not specify explicitly.
   */
  <
    TComponent extends AnyFieldComponent,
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
  ): InjectedFieldComponent<
    TMode,
    TComponent,
    TFieldPropKey,
    FieldComponentPropValue<
      TExplicit,
      TValue,
      PropsOf<TComponent>[TFieldPropKey]
    >
  >

  /**
   * Keeps all component props. Unless you specify a value type, TypeScript
   * infers it from the component's field props or uses `unknown` if it has none.
   *
   * @typeParam TComponent - Library-managed. Do not specify explicitly.
   */
  <TComponent extends AnyFieldComponent>(
    options: FieldComponentWithoutPropOptions<TComponent>,
  ): PreservedFieldComponent<
    TMode,
    TComponent,
    FieldComponentValue<
      TExplicit,
      TValue,
      InferredFieldValue<PropsOf<TComponent>>
    >
  >
}

/**
 * Selects how to determine the value type for a field component.
 *
 * @typeParam TMode - Library-managed. Do not specify explicitly.
 */
interface FieldComponentFactory<TMode extends FieldComponentMode> {
  /** Infer the value type from the field props of the component you pass next. */
  (): FieldComponentPreparer<TMode>
  /**
   * Specify the value type to match when registering the component.
   *
   * @typeParam TValue - The value type the component accepts.
   */
  <TValue>(): FieldComponentPreparer<TMode, TValue, true>
}

/**
 * Prepares field components for registration with `createFormHook`.
 *
 * Call `strict()` or `loose()` to choose how TypeScript matches field value
 * types. Pass the component options to the returned function.
 */
export interface FieldComponentHelper {
  /**
   * Exposes the registered component on fields whose value type matches
   * the component's value type exactly.
   *
   * For example, a component for `string` matches a `string` field but excludes
   * a field typed as `'draft' | 'published'`. Use `loose()` to include both.
   *
   * @example
   * ```ts
   * // Infer string from TextInput's field prop of type SvelteFormField<string>.
   * const TextField = fieldComponent.strict()({
   *   component: TextInput,
   *   replaceProperty: 'field',
   * })
   *
   * // Specify string explicitly and keep all of Hint's props.
   * const TextHint = fieldComponent.strict<string>()({ component: Hint })
   * ```
   */
  strict: FieldComponentFactory<'strict'>
  /**
   * Exposes the registered component on fields whose value type is assignable
   * to the component's value type.
   *
   * For example, a component for `string` matches both `string` and
   * `'draft' | 'published'` fields.
   *
   * @example
   * ```ts
   * // Infer string from TextPreview's field prop of type SvelteFormField<string>.
   * const Preview = fieldComponent.loose()({
   *   component: TextPreview,
   *   replaceProperty: 'field',
   * })
   *
   * // Make Hint available on every field and keep all its props.
   * const FieldHint = fieldComponent.loose<unknown>()({ component: Hint })
   * ```
   */
  loose: FieldComponentFactory<'loose'>
}
