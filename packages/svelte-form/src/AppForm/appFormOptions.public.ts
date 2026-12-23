import type {
  Editable,
  FormOptions,
  InferUnion,
  StandardSchemaInput,
  StandardSchemaV1,
} from '@tanstack/form-core'
import type {
  InferredFormOptions,
  LooseSchemaFormOptions,
  OmittedSubmitReturn,
} from '@tanstack/form-core/internals'
import type {
  AnySvelteFormComponentMap,
  SvelteComponentTree,
} from './componentMap.public.js'
import type { WithLocalFields } from '../utils.lib.js'

/**
 * Adds field components to the ones registered with `createFormHook`
 * for forms that use these options.
 *
 * @typeParam TFieldComponents - Library-managed. Do not specify explicitly.
 */
export interface FormFieldComponentsOption<
  TFieldComponents extends SvelteComponentTree | undefined,
> {
  /**
   * Additional field components for forms created with these options.
   * Use distinct top-level names for components and groups here and in
   * `createFormHook`. A group with the same name replaces the whole group.
   * Registrations stay fixed for the lifetime of the form.
   *
   * @example
   * ```svelte
   * <script lang="ts">
   *   // Register a date picker just for this form.
   *   const form = createAppForm(() => ({
   *     defaultValues: { startDate: '' },
   *     fieldComponents: { DatePicker },
   *   }))
   * </script>
   *
   * <!-- Render the picker on the start date field. -->
   * <form.Field name="startDate">
   *   {#snippet children(field)}
   *     <field.DatePicker />
   *   {/snippet}
   * </form.Field>
   * ```
   */
  fieldComponents?: TFieldComponents
}

/**
 * Combines the form and field components registered with `createFormHook`
 * with the additional field components registered for one form.
 *
 * @typeParam TComponents - Library-managed. Do not specify explicitly.
 * @typeParam TFieldComponents - Library-managed. Do not specify explicitly.
 */
export type WithFormFieldComponents<
  TComponents extends AnySvelteFormComponentMap,
  TFieldComponents extends SvelteComponentTree,
> = WithLocalFields<TComponents, TFieldComponents>

/**
 * Options for `createAppForm`, `appFormOptions`, and `appFormOptions.strictSchema`.
 * Use `fieldComponents` to add controls for this form.
 *
 * @typeParam TFormData - Library-managed. Do not specify explicitly.
 * @typeParam TValidatorConfig - Library-managed. Do not specify explicitly.
 * @typeParam TValidators - Library-managed. Do not specify explicitly.
 * @typeParam TSubmitReturn - Library-managed. Do not specify explicitly.
 * @typeParam TSubmitMeta - Library-managed. Do not specify explicitly.
 * @typeParam TLocalFields - Library-managed. Do not specify explicitly.
 */
export interface AppFormOptions<
  TFormData,
  TValidatorConfig extends unknown[],
  TValidators,
  TSubmitReturn,
  TSubmitMeta,
  TLocalFields extends SvelteComponentTree | undefined,
>
  extends
    FormOptions<
      TFormData,
      TValidatorConfig,
      TValidators,
      TSubmitReturn,
      unknown,
      TSubmitMeta
    >,
    FormFieldComponentsOption<TLocalFields> {}

/**
 * Options for `appFormOptions.looseSchema`. Defaults can omit properties
 * or use `null` or `undefined` even when the schema requires a value.
 *
 * @typeParam TSchemaInput - Library-managed. Do not specify explicitly.
 * @typeParam TFormData - Library-managed. Do not specify explicitly.
 * @typeParam TValidatorConfig - Library-managed. Do not specify explicitly.
 * @typeParam TValidators - Library-managed. Do not specify explicitly.
 * @typeParam TSubmitReturn - Library-managed. Do not specify explicitly.
 * @typeParam TSubmitMeta - Library-managed. Do not specify explicitly.
 * @typeParam TLocalFields - Library-managed. Do not specify explicitly.
 */
export interface LooseSchemaAppFormOptions<
  TSchemaInput,
  TFormData extends Editable<TSchemaInput>,
  TValidatorConfig extends unknown[],
  TValidators,
  TSubmitReturn,
  TSubmitMeta,
  TLocalFields extends SvelteComponentTree | undefined,
>
  extends
    LooseSchemaFormOptions<
      TSchemaInput,
      TFormData,
      TValidatorConfig,
      TValidators,
      TSubmitReturn,
      TSubmitMeta
    >,
    FormFieldComponentsOption<TLocalFields> {}

type InferredAppFormOptions<
  TFormData,
  TValidators,
  TSubmitReturn,
  TComponents,
  TSubmitMeta,
  TLocalFields,
> = InferredFormOptions<
  TFormData,
  TValidators,
  TSubmitReturn,
  WithLocalFields<TComponents, TLocalFields>,
  TSubmitMeta
> &
  ([TLocalFields] extends [undefined]
    ? Record<never, never>
    : { fieldComponents: TLocalFields })

/**
 * The type of the `appFormOptions` helper returned by `createFormHook`.
 *
 * Use `SvelteForm<typeof options>` to type a child component's form prop.
 * It includes the form and field components registered with the hook and
 * any field components you add in `options`.
 *
 * @typeParam TComponents - Library-managed. Do not specify explicitly.
 */
export interface AppFormOptionsApi<out TComponents> {
  /**
   * Defines reusable options for `createAppForm` with inferred form values,
   * validators, and callback types.
   *
   * Use `fieldComponents` to add controls alongside those registered with
   * `createFormHook`. Only forms that use these options get the extra controls.
   *
   * @returns The supplied options object unchanged.
   * @typeParam TFormData - Library-managed. Do not specify explicitly.
   * @typeParam TValidatorConfig - Library-managed. Do not specify explicitly.
   * @typeParam TValidators - Library-managed. Do not specify explicitly.
   * @typeParam TSubmitReturn - Library-managed. Do not specify explicitly.
   * @typeParam TSubmitMeta - Library-managed. Do not specify explicitly.
   * @typeParam TLocalFields - Library-managed. Do not specify explicitly.
   *
   * @example
   * ```svelte
   * <script module lang="ts">
   *   // Register a date picker for booking forms.
   *   export const bookingOptions = appFormOptions({
   *     defaultValues: { startDate: '' },
   *     fieldComponents: { DatePicker },
   *   })
   * </script>
   *
   * <script lang="ts">
   *   // Accept a form created with these options.
   *   type BookingForm = SvelteForm<typeof bookingOptions>
   *   let { form }: { form: BookingForm } = $props()
   * </script>
   *
   * <!-- Use the date picker in the child component. -->
   * <form.Field name="startDate">
   *   {#snippet children(field)}
   *     <field.DatePicker />
   *   {/snippet}
   * </form.Field>
   * ```
   */
  <
    TFormData,
    const TValidatorConfig extends unknown[],
    TValidators,
    TSubmitReturn = OmittedSubmitReturn,
    TSubmitMeta = undefined,
    const TLocalFields extends SvelteComponentTree | undefined = undefined,
  >(
    options: AppFormOptions<
      TFormData,
      TValidatorConfig,
      TValidators,
      TSubmitReturn,
      TSubmitMeta,
      TLocalFields
    >,
  ): InferredAppFormOptions<
    TFormData,
    TValidators,
    TSubmitReturn,
    TComponents,
    TSubmitMeta,
    TLocalFields
  >

  /**
   * Defines options for `createAppForm` whose values follow a Standard Schema's
   * input type. Default values must match that type, including all required
   * properties.
   *
   * The schema supplies the value types without running validation. Add it to
   * `validators` when it should also validate the form.
   *
   * @returns The supplied options object unchanged.
   * @typeParam TSchema - Library-managed. Do not specify explicitly.
   * @typeParam TValidatorConfig - Library-managed. Do not specify explicitly.
   * @typeParam TValidators - Library-managed. Do not specify explicitly.
   * @typeParam TSubmitReturn - Library-managed. Do not specify explicitly.
   * @typeParam TSubmitMeta - Library-managed. Do not specify explicitly.
   * @typeParam TLocalFields - Library-managed. Do not specify explicitly.
   *
   * @example
   * ```svelte
   * <script lang="ts">
   *   // The schema requires a string for startDate.
   *   const bookingOptions = appFormOptions.strictSchema(schema, {
   *     defaultValues: { startDate: '' },
   *     validators: [{ run: schema }],
   *     fieldComponents: { DatePicker },
   *   })
   *
   *   const form = createAppForm(() => bookingOptions)
   * </script>
   *
   * <!-- field.value has type `string`. -->
   * <form.Field name="startDate">
   *   {#snippet children(field)}
   *     <field.DatePicker />
   *   {/snippet}
   * </form.Field>
   * ```
   */
  strictSchema: <
    TSchema extends StandardSchemaV1<any, any>,
    const TValidatorConfig extends unknown[],
    TValidators,
    TSubmitReturn = OmittedSubmitReturn,
    TSubmitMeta = undefined,
    const TLocalFields extends SvelteComponentTree | undefined = undefined,
  >(
    schema: TSchema,
    options: AppFormOptions<
      NoInfer<StandardSchemaInput<TSchema>>,
      TValidatorConfig,
      TValidators,
      TSubmitReturn,
      TSubmitMeta,
      TLocalFields
    >,
  ) => InferredAppFormOptions<
    NoInfer<StandardSchemaInput<TSchema>>,
    TValidators,
    TSubmitReturn,
    TComponents,
    TSubmitMeta,
    TLocalFields
  >

  /**
   * Defines options for `createAppForm` from a Standard Schema's input type.
   * Default values may omit properties or use `null` or `undefined`.
   *
   * Fields and callbacks retain these empty states in their value types,
   * including for nested objects and array items.
   *
   * The schema supplies the value types without running validation. Add it to
   * `validators` when it should also validate the form.
   *
   * @returns The supplied options object unchanged.
   * @typeParam TSchema - Library-managed. Do not specify explicitly.
   * @typeParam TFormData - Library-managed. Do not specify explicitly.
   * @typeParam TValidatorConfig - Library-managed. Do not specify explicitly.
   * @typeParam TValidators - Library-managed. Do not specify explicitly.
   * @typeParam TSubmitReturn - Library-managed. Do not specify explicitly.
   * @typeParam TSubmitMeta - Library-managed. Do not specify explicitly.
   * @typeParam TLocalFields - Library-managed. Do not specify explicitly.
   *
   * @example
   * ```svelte
   * <script lang="ts">
   *   // The schema requires a string for startDate.
   *   const bookingOptions = appFormOptions.looseSchema(schema, {
   *     defaultValues: { startDate: null },
   *     validators: [{ run: schema }],
   *     fieldComponents: { NullableDatePicker },
   *   })
   *
   *   const form = createAppForm(() => bookingOptions)
   * </script>
   *
   * <!-- field.value has type `string | null`. -->
   * <form.Field name="startDate">
   *   {#snippet children(field)}
   *     <field.NullableDatePicker />
   *   {/snippet}
   * </form.Field>
   * ```
   */
  looseSchema: <
    TSchema extends StandardSchemaV1<any, any>,
    const TFormData extends Editable<StandardSchemaInput<TSchema>>,
    const TValidatorConfig extends unknown[],
    TValidators,
    TSubmitReturn = OmittedSubmitReturn,
    TSubmitMeta = undefined,
    const TLocalFields extends SvelteComponentTree | undefined = undefined,
  >(
    schema: TSchema,
    options: LooseSchemaAppFormOptions<
      StandardSchemaInput<TSchema>,
      TFormData,
      TValidatorConfig,
      TValidators,
      TSubmitReturn,
      TSubmitMeta,
      TLocalFields
    >,
  ) => InferredAppFormOptions<
    InferUnion<TFormData, StandardSchemaInput<TSchema>>,
    TValidators,
    TSubmitReturn,
    TComponents,
    TSubmitMeta,
    TLocalFields
  >
}
