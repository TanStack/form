import type {
  AnySvelteFormComponentMap,
  SvelteComponentTree,
  SvelteFormComponentMap,
  SvelteFormComponents,
} from './componentMap.public'
import type { CompatibleFormComponents } from './formComponent.public'
import type {
  CheckedFieldComponents,
  CheckedFormComponents,
  ReservedComponentName,
} from './componentNames.lib'
import type { TanStackFormApi } from '../formApiTypes.public'
import type { DefineFieldGroupFn } from '../FieldGroup/withFields.public'
import type {
  Editable,
  FormApi,
  FormOptions,
  FormOptionsLooseSchemaFn,
  FormOptionsStrictSchemaFn,
  GetFormErrorTypes,
  InferUnion,
  InferredFormOptions,
  OmittedSubmitReturn,
  StandardSchemaInput,
  StandardSchemaV1,
  TanStackFormDefaultOptions,
} from '@tanstack/form-core'
import type { Component } from 'svelte'
import type { AcceptsFieldBrand, ExactFieldBrand } from './fieldComponent.lib'

/**
 * Configures the components and reusable defaults returned by
 * `createFormHook`.
 *
 * Form core resolves defaults against local options. Omitted local properties
 * inherit their defaults. Explicit `undefined` clears defaults only with `replaceDefault`. Listener arrays and
 * invalid-submit callbacks can compose using `{ value, behaviour }`.
 *
 * @example
 * ```ts
 * const { useAppForm } = createFormHook({
 *   formComponents: {
 *     SubmitButton,
 *   },
 *   fieldComponents: {
 *     inputs: {
 *       TextField,
 *     },
 *   },
 *   defaultOptions: {
 *     forms: {
 *       errorVisibility: ({ fieldState }) => fieldState.meta.isBlurred,
 *     },
 *     fields: {
 *       listeners: {
 *         value: [auditListener],
 *         behaviour: 'defaultFirst',
 *       },
 *     },
 *   },
 * })
 *
 * // Form components are flat; field components retain their namespaces:
 * // <form.SubmitButton />
 * // <form.inputs.TextField name="title" />
 * ```
 *
 * @typeParam TFormComponents - Library-managed. Do not specify explicitly.
 * @typeParam TFieldComponents - Library-managed. Do not specify explicitly.
 */
export interface CreateFormHookOptions<
  in out TFormComponents extends SvelteFormComponents = Record<never, never>,
  in out TFieldComponents extends SvelteComponentTree = Record<never, never>,
> {
  formComponents?: TFormComponents &
    CompatibleFormComponents<
      NoInfer<TFormComponents>,
      TFormComponents,
      TFieldComponents
    > &
    CheckedFormComponents<NoInfer<TFormComponents>, ReservedComponentName>
  fieldComponents?: TFieldComponents &
    CheckedFieldComponents<
      NoInfer<TFieldComponents>,
      ReservedComponentName | keyof NoInfer<TFormComponents>
    >
  /**
   * Setup-time defaults for forms, rendered fields and array fields, and form
   * groups. Field defaults also apply to group subfields rendered through
   * either the form or group API.
   *
   * Omitted local properties inherit their defaults. Explicit `undefined` clears
   * listener or invalid-submit defaults only with `replaceDefault`.
   * Listener arrays and invalid-submit callbacks accept
   * `{ value, behaviour }` defaults to select `replaceDefault`, `defaultFirst`,
   * or `localFirst`. Bare defaults use `replaceDefault`.
   */
  defaultOptions?: TanStackFormDefaultOptions
}

/**
 * Field components of one form, which join the ones of `createFormHook` on its
 * fields. A form imports the components it renders, so a page loads only the
 * components of its forms.
 *
 * @example
 * ```ts
 * const form = useAppForm(() => ({
 *   defaultValues: { dockerfile: '' },
 *   fieldComponents: { CodeEditorField },
 * }))
 * ```
 */
export interface FormFieldComponentsOption<
  TFieldComponents extends SvelteComponentTree,
> {
  fieldComponents?: TFieldComponents
}

/** Whether `TAdded` takes every field that `TBase` takes, by their brands. */
type TakesFieldsOf<TAdded, TBase> =
  TAdded extends ExactFieldBrand<infer TValue>
    ? TBase extends ExactFieldBrand<infer TBaseValue>
      ? [TValue, TBaseValue] extends [TBaseValue, TValue]
        ? true
        : false
      : false
    : TAdded extends AcceptsFieldBrand<infer TValue>
      ? TBase extends
          | ExactFieldBrand<infer TBaseValue>
          | AcceptsFieldBrand<infer TBaseValue>
        ? [TBaseValue] extends [TValue]
          ? true
          : false
        : false
      : // A component without a brand takes any field.
        true

/**
 * A replacement fits where the hook's component is used: it takes the props
 * the hook's component takes, and every field it takes.
 */
type FittingComponent<TAdded, TBase, TName extends PropertyKey> =
  TakesFieldsOf<TAdded, TBase> extends true
    ? TBase extends Component<infer TProps, infer TExports>
      ? Component<TProps, TExports>
      : never
    : `"${TName & string}" must take every field the component of the hook takes`

/**
 * Field components of one form, checked against the ones of the hook: an entry
 * that the hook also has may only add to its namespace, or replace its
 * component with one that fits where the hook's is used. Form components of
 * the hook were checked against the hook's entries, so they keep working.
 */
type FittingFieldComponents<TAdded, TBase> = {
  [K in keyof TAdded]: K extends keyof TBase
    ? TBase[K] extends Component<any>
      ? FittingComponent<TAdded[K], TBase[K], K>
      : TAdded[K] extends Component<any>
        ? TBase[K]
        : FittingFieldComponents<TAdded[K], TBase[K]>
    : TAdded[K]
}

/**
 * The `fieldComponents` option of one form of a hook, checked against the
 * hook's components and the names the form uses.
 */
interface AppFormFieldComponentsOption<
  TFieldComponents extends SvelteComponentTree,
  TComponents extends AnySvelteFormComponentMap,
> {
  fieldComponents?: TFieldComponents &
    FittingFieldComponents<
      NoInfer<TFieldComponents>,
      TComponents['fieldComponents']
    > &
    CheckedFieldComponents<
      NoInfer<TFieldComponents>,
      ReservedComponentName | keyof TComponents['formComponents']
    >
}

/**
 * Joins two component trees like the runtime does: a component of `TAdded`
 * replaces the entry of `TBase` with its name, and shared namespaces merge.
 */
type MergeComponentTrees<TBase, TAdded> = [keyof TAdded] extends [never]
  ? TBase
  : {
      [K in keyof TBase | keyof TAdded]: K extends keyof TAdded
        ? K extends keyof TBase
          ? TBase[K] extends Component<any>
            ? TAdded[K]
            : TAdded[K] extends Component<any>
              ? TAdded[K]
              : MergeComponentTrees<TBase[K], TAdded[K]>
          : TAdded[K]
        : TBase[K & keyof TBase]
    }

/** The components of a hook with the field components of one form. */
export type WithFormFieldComponents<
  TComponents extends AnySvelteFormComponentMap,
  TFieldComponents extends SvelteComponentTree,
> = SvelteFormComponentMap<
  TComponents['formComponents'],
  MergeComponentTrees<TComponents['fieldComponents'], TFieldComponents>
>

/** Inferred options that carry the field components of one form. */
type AppFormInferredOptions<
  TComponents extends AnySvelteFormComponentMap,
  TFormData,
  TValidators,
  TSubmitReturn,
  TSubmitMeta,
  TFieldComponents extends SvelteComponentTree,
> = InferredFormOptions<
  TFormData,
  TValidators,
  TSubmitReturn,
  WithFormFieldComponents<TComponents, TFieldComponents>,
  TSubmitMeta
> &
  FormFieldComponentsOption<TFieldComponents>

export type UseAppFormHook<TComponents extends AnySvelteFormComponentMap> = <
  TFormData,
  const TValidatorConfig extends unknown[],
  TValidators,
  // void lets omitted onSubmit resolve to no error type
  TSubmitReturn = void,
  TSubmitMeta = undefined,
  const TFieldComponents extends SvelteComponentTree = Record<never, never>,
>(
  options: () => FormOptions<
    TFormData,
    TValidatorConfig,
    TValidators,
    TSubmitReturn,
    unknown,
    TSubmitMeta
  > &
    AppFormFieldComponentsOption<TFieldComponents, TComponents>,
) => TanStackFormApi<
  FormApi<
    TFormData,
    GetFormErrorTypes<TValidators, TSubmitReturn>,
    TSubmitMeta
  >,
  WithFormFieldComponents<TComponents, TFieldComponents>
>

type AppFormStrictSchemaFn<TComponents extends AnySvelteFormComponentMap> = <
  TSchema extends StandardSchemaV1<any, any>,
  const TValidatorConfig extends unknown[],
  TValidators,
  TSubmitReturn = OmittedSubmitReturn,
  TSubmitMeta = undefined,
  const TFieldComponents extends SvelteComponentTree = Record<never, never>,
>(
  schema: TSchema,
  options: FormOptions<
    NoInfer<StandardSchemaInput<TSchema>>,
    TValidatorConfig,
    TValidators,
    TSubmitReturn,
    unknown,
    TSubmitMeta
  > &
    AppFormFieldComponentsOption<TFieldComponents, TComponents>,
) => AppFormInferredOptions<
  TComponents,
  NoInfer<StandardSchemaInput<TSchema>>,
  TValidators,
  TSubmitReturn,
  TSubmitMeta,
  TFieldComponents
>

type AppFormLooseSchemaFn<TComponents extends AnySvelteFormComponentMap> = <
  TSchema extends StandardSchemaV1<any, any>,
  const TFormData extends Editable<StandardSchemaInput<TSchema>>,
  const TValidatorConfig extends unknown[],
  TValidators,
  TSubmitReturn = OmittedSubmitReturn,
  TSubmitMeta = undefined,
  const TFieldComponents extends SvelteComponentTree = Record<never, never>,
>(
  schema: TSchema,
  options: Omit<
    FormOptions<
      InferUnion<TFormData, StandardSchemaInput<TSchema>>,
      TValidatorConfig,
      TValidators,
      TSubmitReturn,
      unknown,
      TSubmitMeta
    >,
    'defaultValues'
  > & {
    defaultValues: TFormData
  } & AppFormFieldComponentsOption<TFieldComponents, TComponents>,
) => AppFormInferredOptions<
  TComponents,
  InferUnion<TFormData, StandardSchemaInput<TSchema>>,
  TValidators,
  TSubmitReturn,
  TSubmitMeta,
  TFieldComponents
>

/**
 * Reusable options of an app form. Their `fieldComponents` travel with them, so
 * every form made from them has those components.
 */
export interface AppFormOptionsApi<
  TComponents extends AnySvelteFormComponentMap,
> {
  <
    TFormData,
    const TValidatorConfig extends unknown[],
    TValidators,
    TSubmitReturn = OmittedSubmitReturn,
    TSubmitMeta = undefined,
    const TFieldComponents extends SvelteComponentTree = Record<never, never>,
  >(
    options: FormOptions<
      TFormData,
      TValidatorConfig,
      TValidators,
      TSubmitReturn,
      unknown,
      TSubmitMeta
    > &
      AppFormFieldComponentsOption<TFieldComponents, TComponents>,
  ): AppFormInferredOptions<
    TComponents,
    TFormData,
    TValidators,
    TSubmitReturn,
    TSubmitMeta,
    TFieldComponents
  >

  /** Like `formOptions.strictSchema`, with the `fieldComponents` of a form. */
  strictSchema: AppFormStrictSchemaFn<TComponents> &
    FormOptionsStrictSchemaFn<TComponents>
  /** Like `formOptions.looseSchema`, with the `fieldComponents` of a form. */
  looseSchema: AppFormLooseSchemaFn<TComponents> &
    FormOptionsLooseSchemaFn<TComponents>
}

/**
 * App Form hooks and helpers bound to the components registered with
 * `createFormHook`.
 *
 * @typeParam TComponents - Library-managed. Do not specify explicitly.
 */
export interface AppFormHookResult<
  TComponents extends AnySvelteFormComponentMap,
> {
  /**
   * Defines reusable form options that retain the components registered with
   * `createFormHook`.
   *
   * Use the result with `SvelteForm` when a child component needs the type of
   * one known App Form, including its registered field and form components.
   * Their `fieldComponents` join the ones of `createFormHook`.
   */
  appFormOptions: AppFormOptionsApi<TComponents>
  /**
   * Defines a field group whose fields expose the field components registered
   * with `createFormHook`.
   */
  defineAppFieldGroup: DefineFieldGroupFn<TComponents['fieldComponents']>
  /**
   * Creates a Svelte form API extended with the field and form components
   * registered with `createFormHook`.
   */
  useAppForm: UseAppFormHook<TComponents>
}
