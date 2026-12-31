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
import type { ReactComponentTree } from './componentMap.public'
import type { WithLocalFields } from '../utils.lib'

interface AppFormFieldComponents<
  TLocalFields extends ReactComponentTree | undefined,
> {
  /**
   * Additional field components for forms created with these options.
   * Use top-level names distinct from those registered with `createFormHook`.
   * Registrations stay fixed for the lifetime of the form.
   *
   * @example
   * ```tsx
   * function BookingForm() {
   *   // Register a date picker just for this form.
   *   const form = useAppForm({
   *     defaultValues: { startDate: '' },
   *     fieldComponents: { DatePicker },
   *   })
   *
   *   // Render the picker on the start date field.
   *   return (
   *     <form.Field name="startDate">
   *       {(field) => <field.DatePicker field={field} />}
   *     </form.Field>
   *   )
   * }
   * ```
   */
  fieldComponents?: TLocalFields
}

/**
 * Options for `useAppForm`, `appFormOptions`, and `appFormOptions.strictSchema`.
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
  TLocalFields extends ReactComponentTree | undefined,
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
    AppFormFieldComponents<TLocalFields> {}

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
  TLocalFields extends ReactComponentTree | undefined,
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
    AppFormFieldComponents<TLocalFields> {}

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
 * Use `TanStackForm<typeof options>` to type a child component's form prop.
 * It includes the form and field components registered with the hook and
 * any field components you add in `options`.
 *
 * @typeParam TComponents - Library-managed. Do not specify explicitly.
 */
export interface AppFormOptionsApi<out TComponents> {
  /**
   * Defines reusable options for `useAppForm` with inferred form values,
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
   * ```tsx
   * // Register a date picker for booking forms.
   * const bookingOptions = appFormOptions({
   *   defaultValues: { startDate: '' },
   *   fieldComponents: { DatePicker },
   * })
   *
   * // Use the date picker in a child component.
   * type BookingForm = TanStackForm<typeof bookingOptions>
   *
   * function StartDate({ form }: { form: BookingForm }) {
   *   return (
   *     <form.Field name="startDate">
   *       {(field) => <field.DatePicker field={field} />}
   *     </form.Field>
   *   )
   * }
   * ```
   */
  <
    TFormData,
    const TValidatorConfig extends unknown[],
    TValidators,
    TSubmitReturn = OmittedSubmitReturn,
    TSubmitMeta = undefined,
    const TLocalFields extends ReactComponentTree | undefined = undefined,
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
   * Defines options for `useAppForm` whose values follow a Standard Schema's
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
   * ```tsx
   * // The schema requires a string for startDate.
   * const bookingOptions = appFormOptions.strictSchema(schema, {
   *   defaultValues: { startDate: '' },
   *   validators: [{ run: schema }],
   *   fieldComponents: { DatePicker },
   * })
   *
   * // Inside the form component, field.value has type `string`.
   * function BookingForm() {
   *   const form = useAppForm(bookingOptions)
   *   return (
   *     <form.Field name="startDate">
   *       {(field) => <field.DatePicker field={field} />}
   *     </form.Field>
   *   )
   * }
   * ```
   */
  strictSchema: <
    TSchema extends StandardSchemaV1<any, any>,
    const TValidatorConfig extends unknown[],
    TValidators,
    TSubmitReturn = OmittedSubmitReturn,
    TSubmitMeta = undefined,
    const TLocalFields extends ReactComponentTree | undefined = undefined,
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
   * Defines options for `useAppForm` from a Standard Schema's input type.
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
   * ```tsx
   * // The schema requires a string for startDate.
   * const bookingOptions = appFormOptions.looseSchema(schema, {
   *   defaultValues: { startDate: null },
   *   validators: [{ run: schema }],
   *   fieldComponents: { DatePicker },
   * })
   *
   * // Inside the form component, field.value has type `string | null`.
   * function BookingForm() {
   *   const form = useAppForm(bookingOptions)
   *   return (
   *     <form.Field name="startDate">
   *       {(field) => <field.DatePicker field={field} />}
   *     </form.Field>
   *   )
   * }
   * ```
   */
  looseSchema: <
    TSchema extends StandardSchemaV1<any, any>,
    const TFormData extends Editable<StandardSchemaInput<TSchema>>,
    const TValidatorConfig extends unknown[],
    TValidators,
    TSubmitReturn = OmittedSubmitReturn,
    TSubmitMeta = undefined,
    const TLocalFields extends ReactComponentTree | undefined = undefined,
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
