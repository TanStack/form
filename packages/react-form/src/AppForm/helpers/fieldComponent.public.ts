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

/** A reusable field component prepared by `fieldComponent.strict()` or `fieldComponent.loose()`. */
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
  component: TComponent
  replaceProperty?: never
}

interface FieldComponentWithPropOptions<
  TComponent extends AnyFieldComponent,
  TFieldPropKey extends keyof PropsOf<TComponent>,
  TValue,
  TExplicit extends boolean,
> {
  component: TComponent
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
  (): FieldComponentPreparer<TMode>
  <TValue>(): FieldComponentPreparer<TMode, TValue, true>
}

type RequiredFieldKey<TProps> = {
  [K in keyof TProps]-?: TProps[K] extends ReactFormField<any>
    ? CheckForField<TProps[K], K>
    : never
}[keyof TProps] &
  string

type FieldBindingOptions<TComponent, TKey> = {
  readonly component: TComponent
  readonly replaceProperty: TKey
}

export type GenericFieldComponentRegistration<
  TComponent extends AnyFieldComponent,
  TBinding,
  TKey extends PropertyKey,
> = TComponent &
  FieldComponentBrand<GenericFieldComponentMetadata<TBinding, TKey>>

/** Describes how a generic component specializes to a field's value type. */
export abstract class FieldComponentSpecialization<
  TValue,
  TComponent extends AnyFieldComponent = AnyFieldComponent,
> {
  constructor(protected readonly component: TComponent) {}
  declare readonly value: TValue

  /** Implement with `render: typeof this.component<this['value']> = this.component`. */
  abstract render: (props: never) => ReactNode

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

export type GenericFieldComponentBase<
  TComponent extends AnyFieldComponent,
  TKey extends keyof PropsOf<TComponent>,
> = (abstract new () => FieldComponentSpecialization<
  FieldValueFromProp<PropsOf<TComponent>[TKey]>,
  TComponent
>) & {
  createComponent<TBinding extends FieldComponentSpecialization<unknown>>(
    this: new () => TBinding,
  ): GenericFieldComponentRegistration<TComponent, TBinding, TKey>
}

/**
 * Prepares field components for registration with `createFormHook`.
 *
 * The helpers control which field value types expose each registered component
 * in TypeScript. With `replaceProperty`, pass the selected prop when rendering
 * the prepared component directly. When rendering it through a field, the field
 * supplies that prop.
 */
export interface FieldComponentHelper {
  /**
   * @example
   * ```tsx
   * const AbstractSelectField = fieldComponent.generic({
   *   component: Select,
   *   replaceProperty: 'field',
   * })
   *
   * export class SelectFieldDefinition extends AbstractSelectField {
   *   render: typeof this.component<this['value']> = this.component
   * }
   *
   * export const SelectField = SelectFieldDefinition.createComponent()
   * ```
   */
  generic: typeof FieldComponentSpecialization.generic
  strict: FieldComponentFactory<'strict'>
  loose: FieldComponentFactory<'loose'>
  /** Group field components under a name. Use this at each nested level. */
  namespace<const TTree extends ReactComponentTree>(
    tree: TTree,
  ): FieldComponentNamespace<TTree>
}
