import type {
  FormOptionsOnSubmitFn,
  FormOptionsOnSubmitInvalidFn,
  GetValidatorOutputs,
} from './formSubmit.public'
import type { ErrorVisibilityFn } from './errorVisibility.public'
import type { FormOptionsValidators } from '../pipeline/validation/formValidators.public'
import type { FormListeners } from '../pipeline/listeners/formListeners.public'
import type { GetFormErrorTypes } from '../validation/state.public'
import type { ServerStateInput } from './formServerState.public'
import type {
  StandardSchemaInput,
  StandardSchemaV1,
} from '../validation/results/standardSchema.public'
import type { Awaitable } from '../types.public'
import type { Editable, InferUnion } from '../utils.public'

declare const formOptionsTypePayloadSymbol: unique symbol
/**
 * Marks omitted submission sources so shared options can add a handler later.
 *
 * **Important**: Internal use only.
 */
declare const omittedSubmitReturnSymbol: unique symbol

type FormOptionsSubmitReturn<TSubmitReturn> =
  TSubmitReturn extends typeof omittedSubmitReturnSymbol
    ? unknown
    : TSubmitReturn

type OmittedSubmitKey<TSubmitReturn> = unknown extends TSubmitReturn
  ? never
  : TSubmitReturn extends typeof omittedSubmitReturnSymbol
    ? 'onSubmit' | 'serverState'
    : never

type TryGetValidatorOutputs<TValidators> =
  TValidators extends ReadonlyArray<unknown>
    ? GetValidatorOutputs<TValidators>
    : []

type InferredFormValidators<TValidators> = TValidators &
  (TValidators extends ReadonlyArray<unknown> ? unknown : [])

// Validators need context when the options are first made. However, the same context
// can break when spreading or reusing form options.
// This type removes the constraint so that it keeps playing nice when spread.
type InferredFormOptions<
  TFormData,
  TValidators,
  TSubmitReturn,
  TPayload,
  TSubmitMeta = undefined,
> = Omit<
  FormOptions<
    TFormData,
    [],
    TValidators,
    FormOptionsSubmitReturn<TSubmitReturn>,
    TPayload,
    TSubmitMeta
  >,
  'validators' | OmittedSubmitKey<TSubmitReturn>
> & {
  validators?: NoInfer<InferredFormValidators<TValidators>>
}

/**
 * Configures a form's initial values, validation, listeners, and submission.
 *
 * Pass these options to a framework adapter's form creation API. Use
 * `formOptions` when defining reusable options so values and callbacks retain
 * their inferred types.
 *
 * @typeParam TFormData - Library-managed. Do not specify explicitly.
 * @typeParam TValidatorConfig - Library-managed. Do not specify explicitly.
 * @typeParam TValidators - Library-managed. Do not specify explicitly.
 * @typeParam TPayload - Library-managed. Do not specify explicitly.
 */
export interface FormOptions<
  TFormData,
  TValidatorConfig extends unknown[],
  TValidators,
  TSubmitReturn,
  out TPayload,
  TSubmitMeta = undefined,
> {
  /**
   * INTERNAL USE ONLY
   *
   * A custom type payload that adapters need for things like form composition. Not a real runtime value.
   */
  readonly [formOptionsTypePayloadSymbol]?: TPayload
  /**
   * The values your form starts with.
   *
   * `reset()` restores these values, and `isDefaultValue` checks whether the
   * current values match them.
   *
   * You can supply a new object whenever options are updated. Defaults are
   * compared deeply, so recreating equal objects and arrays leaves them unchanged.
   *
   * When defaults change, untouched top-level fields receive the new values.
   * Values under touched top-level fields are preserved.
   *
   * @example
   * ```ts
   * formOptions({
   *   defaultValues: {
   *     name: '',
   *     age: 0,
   *     interests: [] as string[],
   *   },
   *   onSubmit: ({ value }) => {
   *      // Use values
   *   },
   * })
   * ```
   */
  defaultValues: TFormData
  /** Default metadata used when a submission does not supply an override. */
  onSubmitMeta?: TSubmitMeta
  /**
   * Identifies this form through `formApi.formId`.
   *
   * When omitted, an identifier is generated when the form is created and
   * preserved across option updates. Supplying a new `formId` replaces it.
   */
  formId?: string
  /**
   * Controls when fields expose validation errors. Return `true` to show errors
   * or `false` to hide them. This only affects their visibility and does not
   * change the form's validity.
   *
   * Applies to every field unless the field supplies its own `errorVisibility`.
   * When no `errorVisibility` is provided, errors are always exposed.
   *
   * @example
   * ```ts
   * formOptions({
   *   defaultValues: { name: '' },
   *   errorVisibility: ({ state, fieldState }) =>
   *     fieldState.meta.isBlurred || state.submissionAttempts > 0,
   * })
   * ```
   */
  errorVisibility?: ErrorVisibilityFn<NoInfer<TFormData>>
  /**
   * An ordered array of validators for the complete form values.
   *
   * By default, validators run only on submission. See `triggers` and
   * `skipOnSubmit` to change when they run.
   *
   * Submission outputs follow the same array order.
   *
   * Make sure to not dynamically change the array length.
   *
   * @example
   * ```ts
   * formOptions({
   *   defaultValues: { name: '' },
   *   validators: [
   *     {
   *       triggers: ['change'],
   *       run: ({ value, createErrorMap }) => {
   *         // Form validators can set errors on fields
   *         const map = createErrorMap();
   *         if (!value.name.trim()) {
   *           map.fields.name = 'Enter a name';
   *         }
   *         return map;
   *       },
   *     },
   *   ],
   * })
   * ```
   */
  validators?: TValidators &
    FormOptionsValidators<
      NoInfer<TFormData>,
      TValidatorConfig,
      NoInfer<TValidators>,
      NoInfer<TSubmitMeta>
    >
  /**
   * Callbacks for change, blur, submit, mount, and reset events.
   *
   * Use listeners for work that does not depend on other listeners. Return
   * values are ignored, and returned promises are not awaited.
   *
   * @example
   * ```ts
   * formOptions({
   *   defaultValues: { name: '' },
   *   listeners: [
   *     {
   *       triggers: ['change'],
   *       triggerDebounceMs: 200,
   *       run: ({ value }) => {
   *         localStorage.setItem('profile-draft', JSON.stringify(value))
   *       },
   *     },
   *   ],
   * })
   * ```
   */
  listeners?:
    | FormListeners<
        NoInfer<TFormData>,
        // TSubmitReturn would make it depend on property order (putting `onSubmit` before or after)
        // Overall, it's not really necessary for the listeners section, since we can guarantee that
        // a submit error that might exist must have the `ValidationIssue` signature.
        NoInfer<GetFormErrorTypes<TValidators, unknown>>,
        NoInfer<TSubmitMeta>
      >
    // explicit undefined is tsconfig-dependent, so leave this
    | undefined
  /**
   * Applies each new server result. Only the initial result restores a value
   * snapshot. An explicit server reset can replace values and defaults later.
   */
  serverState?: ServerStateInput<NoInfer<TFormData>, TSubmitReturn> | null
  /**
   * Handles submission after field and form submission validation succeeds.
   * A returned promise is awaited before submission finishes.
   *
   * The context provides form values, validator outputs, the form instance, and
   * helpers for reporting submission errors.
   *
   * You can also report form and field errors discovered during submission,
   * such as validation errors returned by the server.
   *
   * @example
   * ```ts
   * formOptions({
   *   defaultValues: { name: '' },
   *   onSubmit: async ({ value, createErrorMap }) => {
   *     const response = await createProfile();
   *     if (response.error === 'username_taken') {
   *       return createErrorMap({ fields: { name: 'This name is taken' }})
   *     }
   *     return redirect({ to: '/my-profile' })
   *   },
   * })
   * ```
   */
  onSubmit?: FormOptionsOnSubmitFn<
    TFormData,
    TryGetValidatorOutputs<TValidators>,
    Awaitable<TSubmitReturn>,
    NoInfer<TSubmitMeta>
  >
  /**
   * Handles a failed submission, including submission validation failures,
   * errors returned from `onSubmit`, and exceptions during validation or
   * `onSubmit`.
   *
   * A returned promise is awaited before submission finishes.
   *
   * @example
   * ```ts
   * formOptions({
   *   defaultValues: { name: '' },
   *   onSubmitInvalid: () => {
   *     // Focus on first invalid input
   *     document.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
   *   },
   * })
   * ```
   */
  onSubmitInvalid?:
    | FormOptionsOnSubmitInvalidFn<
        NoInfer<TFormData>,
        NoInfer<
          GetFormErrorTypes<TValidators, FormOptionsSubmitReturn<TSubmitReturn>>
        >,
        NoInfer<TSubmitMeta>
      >
    // explicit undefined is tsconfig-dependent, so leave this
    | undefined
}

/**
 * Function type for creating form options whose default values match a Standard
 * Schema's input type.
 *
 * @returns The supplied options object unchanged.
 * @typeParam TPayload - Library-managed. Do not specify explicitly.
 * @typeParam TSchema - Library-managed. Do not specify explicitly.
 * @typeParam TValidatorConfig - Library-managed. Do not specify explicitly.
 * @typeParam TValidators - Library-managed. Do not specify explicitly.
 * @typeParam TSubmitReturn - Library-managed. Do not specify explicitly.
 */
export type FormOptionsStrictSchemaFn<out TPayload> = <
  TSchema extends StandardSchemaV1<any, any>,
  const TValidatorConfig extends unknown[],
  TValidators,
  TSubmitReturn = typeof omittedSubmitReturnSymbol,
  TSubmitMeta = undefined,
>(
  schema: TSchema,
  options: FormOptions<
    NoInfer<StandardSchemaInput<TSchema>>,
    TValidatorConfig,
    TValidators,
    TSubmitReturn,
    unknown,
    TSubmitMeta
  >,
) => InferredFormOptions<
  NoInfer<StandardSchemaInput<TSchema>>,
  TValidators,
  TSubmitReturn,
  TPayload,
  TSubmitMeta
>

type LooseSchemaFormOptions<
  TSchemaInput,
  TFormData extends Editable<TSchemaInput>,
  TValidatorConfig extends unknown[],
  TValidators,
  TSubmitReturn,
  TSubmitMeta = undefined,
> = Omit<
  FormOptions<
    InferUnion<TFormData, TSchemaInput>,
    TValidatorConfig,
    TValidators,
    TSubmitReturn,
    unknown,
    TSubmitMeta
  >,
  'defaultValues'
> & {
  defaultValues: TFormData
}

/**
 * Function type for creating form options from a Standard Schema with defaults
 * that may omit properties or contain `null` or `undefined`.
 *
 * @returns The supplied options object unchanged.
 * @typeParam TPayload - Library-managed. Do not specify explicitly.
 * @typeParam TSchema - Library-managed. Do not specify explicitly.
 * @typeParam TFormData - Library-managed. Do not specify explicitly.
 * @typeParam TValidatorConfig - Library-managed. Do not specify explicitly.
 * @typeParam TValidators - Library-managed. Do not specify explicitly.
 * @typeParam TSubmitReturn - Library-managed. Do not specify explicitly.
 */
export type FormOptionsLooseSchemaFn<out TPayload> = <
  TSchema extends StandardSchemaV1<any, any>,
  const TFormData extends Editable<StandardSchemaInput<TSchema>>,
  const TValidatorConfig extends unknown[],
  TValidators,
  TSubmitReturn = typeof omittedSubmitReturnSymbol,
  TSubmitMeta = undefined,
>(
  schema: TSchema,
  options: LooseSchemaFormOptions<
    StandardSchemaInput<TSchema>,
    TFormData,
    TValidatorConfig,
    TValidators,
    TSubmitReturn,
    TSubmitMeta
  >,
) => InferredFormOptions<
  InferUnion<TFormData, StandardSchemaInput<TSchema>>,
  TValidators,
  TSubmitReturn,
  TPayload,
  TSubmitMeta
>

/**
 * The form-options helper type used by `formOptions` and adapter helpers such
 * as `appFormOptions` to retain registered component types.
 *
 * @typeParam TPayload - Library-managed. Do not specify explicitly.
 */
export interface FormOptionsApi<out TPayload> {
  /**
   * Infers form values, validator settings, and callback types for reusable
   * options.
   *
   * @typeParam TFormData - Library-managed. Do not specify explicitly.
   * @typeParam TValidatorConfig - Library-managed. Do not specify explicitly.
   * @typeParam TValidators - Library-managed. Do not specify explicitly.
   */
  <
    TFormData,
    const TValidatorConfig extends unknown[],
    TValidators,
    TSubmitReturn = typeof omittedSubmitReturnSymbol,
    TSubmitMeta = undefined,
  >(
    options: FormOptions<
      TFormData,
      TValidatorConfig,
      TValidators,
      TSubmitReturn,
      unknown,
      TSubmitMeta
    >,
  ): InferredFormOptions<
    TFormData,
    TValidators,
    TSubmitReturn,
    TPayload,
    TSubmitMeta
  >

  /**
   * Defines form options whose values follow a Standard Schema's input type.
   * Default values must match that type, including any required properties.
   *
   * The schema supplies the value types without running validation. Add it to
   * `validators` when it should also validate the form.
   *
   * @example
   * ```ts
   * // schema input: { name: string; age: number }
   * const profileOptions = formOptions.strictSchema(schema, {
   *   defaultValues: { name: '', age: 0 },
   *   validators: [{ run: schema }],
   * })
   * ```
   */
  strictSchema: FormOptionsStrictSchemaFn<TPayload>
  /**
   * Defines form options from a Standard Schema's input type while allowing
   * defaults to omit properties or use `null` or `undefined`.
   *
   * These empty states remain part of the form's value types, including inside
   * callbacks. This also applies to nested objects and array items.
   *
   * The schema supplies the value types without running validation. Add it to
   * `validators` when it should also validate the form.
   *
   * @example
   * ```ts
   * // schema input: { name: string; age: number }
   * const profileOptions = formOptions.looseSchema(schema, {
   *   defaultValues: { age: null },
   *   validators: [{ run: schema }],
   * })
   * ```
   */
  looseSchema: FormOptionsLooseSchemaFn<TPayload>
}

/**
 * Defines reusable form options with inferred values, validators, and callback
 * types.
 *
 * Returns the supplied object unchanged. Pass the result to a framework
 * adapter's form creation API to create a form.
 *
 * @example
 * ```ts
 * const profileOptions = formOptions({
 *   defaultValues: { name: '' },
 *   validators: [
 *     {
 *       triggers: ['blur'],
 *       run: ({ value }) => (value.name.trim() ? undefined : 'Enter a name'),
 *     },
 *   ],
 * })
 * ```
 */
export const formOptions = ((opts) => opts) as FormOptionsApi<unknown>

formOptions.strictSchema = (_schema, opts) => opts as never
formOptions.looseSchema = (_schema, opts) => opts as never

/**
 * Form options whose data, validator, and submission return types are erased.
 *
 * Use this type only when reusable code does not need type-safe access to
 * values, validators, or submission results.
 */
export interface AnyFormOptions extends Omit<
  FormOptions<any, any, any, any, any, any>,
  'onSubmit' | 'onSubmitInvalid'
> {
  onSubmit?: FormOptionsOnSubmitFn<any, any, any, any>
  onSubmitInvalid?: FormOptionsOnSubmitInvalidFn<any, any, any> | undefined
}
