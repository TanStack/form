import type {
  FormValidationFailure,
  ValidationErrorMap,
  ValidationErrorMapHelper,
  ValidationFailure,
  ValidationOutput,
} from '../validation/results/results.public'
import type {
  SchemaParsingContext,
  StandardSchemaV1,
} from '../validation/results/standardSchema.public'
import type { ParseValidatorCondition } from '../pipeline/validation/formValidators.public'
import type { submitErrorSymbol } from '../submissionError.lib'
import type {
  FormApi,
  FormError,
  ResolvedFormApi,
  SubmitResetFn,
} from './FormApi.public'
import type { ScopedErrorTypes } from '../validation/state.public'
import type { Awaitable } from '../types.public'

type UnwrapValidatorFunction<TOutput> =
  TOutput extends ValidationOutput<infer T> ? T : undefined

// Make sure TSkipOnSubmit is distributed so that we get boolean -> possibly undefined
type GetValidatorRunOutput<TRun, TSkipOnSubmit> = TSkipOnSubmit extends true
  ? undefined
  : TRun extends StandardSchemaV1<any, infer TOutput>
    ? TOutput
    : TRun extends (...args: any) => infer TOutput
      ? UnwrapValidatorFunction<Awaited<TOutput>>
      : undefined

type GetValidatorOutput<TValidator> = TValidator extends { run: infer TRun }
  ? GetValidatorRunOutput<
      TRun,
      TValidator extends { skipOnSubmit: infer TCondition }
        ? ParseValidatorCondition<TCondition>
        : false
    >
  : undefined

/**
 * Infers form validators' submission output types in configuration order.
 *
 * Standard Schemas contribute their parsed output types. Validator functions
 * contribute the payload types of their `createOutput` results, including
 * results returned in promises. Successful returns without an output contribute
 * `undefined`.
 *
 * `skipOnSubmit: true` makes an entry `undefined`. A callback or `boolean`
 * condition allows `undefined` alongside the validator's output type.
 *
 * @typeParam TValidators - Library-managed. Do not specify explicitly.
 */
export type GetValidatorOutputs<TValidators extends ReadonlyArray<unknown>> = {
  [K in keyof TValidators]: GetValidatorOutput<TValidators[K]>
}

export type OnSubmitError<T> = {
  readonly [submitErrorSymbol]: T
}

export type CreateValidationErrorFn<TFormData> = <
  TError extends FormValidationFailure<TFormData>,
>(
  error: TError,
) => OnSubmitError<TError>

export type CreatedSubmitErrorMap<TFormData> =
  ValidationErrorMapHelper<TFormData> &
    OnSubmitError<ValidationErrorMapHelper<TFormData>>

/**
 * Builds a mutable error map to return from `onSubmit` and report validation errors.
 *
 * @typeParam TFormData - Library-managed. Do not specify explicitly.
 */
export type CreateSubmitErrorMapFn<TFormData> = (
  initial?: Partial<
    ValidationErrorMap<TFormData, ValidationFailure, ValidationFailure>
  >,
) => CreatedSubmitErrorMap<TFormData>

interface SubmitHelpers<TFormData> extends SchemaParsingContext<
  TFormData,
  CreatedSubmitErrorMap<TFormData>
> {
  /**
   * Wraps existing errors so `onSubmit` can return them as validation errors.
   * Calling this helper alone does not update validation state.
   *
   * Accepts error messages, issue objects, arrays of errors, or an error map.
   * For a group, field paths in an error map are relative to the group.
   *
   * - If you want to build or edit errors by field, use
   *   {@link BaseSubmitContext.createErrorMap | createErrorMap}.
   * - To parse a Standard Schema, use
   *   {@link SchemaParsingContext.parseWithSchema | parseWithSchema} or
   *   {@link SchemaParsingContext.parseWithSchemaAsync | parseWithSchemaAsync}
   *   and return the result's `errors` on failure.
   *
   * @example
   * ```ts
   * formOptions({
   *   defaultValues: { name: '' },
   *   onSubmit: async ({ value, createValidationError }) => {
   *     if (await nameIsTaken(value.name)) {
   *       return createValidationError('Name is already taken')
   *     }
   *     await saveProfile(value)
   *   },
   * })
   * ```
   */
  createValidationError: CreateValidationErrorFn<TFormData>
  /**
   * Builds a mutable map of submission errors from optional initial errors.
   *
   * - If you already have errors ready to return, use
   *   {@link BaseSubmitContext.createValidationError | createValidationError}.
   * - To parse a Standard Schema, use
   *   {@link SchemaParsingContext.parseWithSchema | parseWithSchema} or
   *   {@link SchemaParsingContext.parseWithSchemaAsync | parseWithSchemaAsync}
   *   and return the result's `errors` on failure.
   * - Add errors with `addFormError` and `addFieldError`.
   * - Return the map from `onSubmit` to report its errors.
   * - The `form` entry targets the submitting form or group.
   * - Field paths are relative to the submitting form or group.
   * - An empty map indicates success.
   *
   * @example
   * ```ts
   * formOptions({
   *   defaultValues: { name: '' },
   *   onSubmit: async ({ value, createErrorMap }) => {
   *     const errors = createErrorMap()
   *     if (await nameIsTaken(value.name)) {
   *       errors.addFieldError('name', 'Name is already taken')
   *     }
   *     return errors
   *   },
   * })
   * ```
   */
  createErrorMap: CreateSubmitErrorMapFn<TFormData>
}

/**
 * Submission metadata, an abort signal, and helpers for resetting values
 * and reporting errors in a form or form group's `onSubmit` callback.
 *
 * @typeParam TFormData - Library-managed. Do not specify explicitly.
 * @typeParam TSubmitMeta - Library-managed. Do not specify explicitly.
 */
export interface BaseSubmitContext<
  TFormData,
  TSubmitMeta = undefined,
> extends SubmitHelpers<TFormData> {
  /**
   * Resets the submitting form or group and keeps the submission outcome by default.
   * Optionally pass new default values as the first argument.
   *
   * @remarks
   * **Important:** `reset` has no effect once the form or group unmounts, resets,
   * or starts another submission.
   *
   * @example
   * ```ts
   * // Restore the defaults and reset the attempt count to zero.
   * reset()
   *
   * // Replace both the current values and the defaults.
   * reset({ name: 'Ada' })
   *
   * // Change the current values but keep the original defaults.
   * reset({ name: 'Ada' }, { keepDefaultValues: true })
   *
   * // Restore the defaults and keep the attempt count.
   * reset(undefined, { keepSubmissionAttempts: true })
   *
   * // Clear the outcome and abort the running callback's signal.
   * reset(undefined, { discardSubmission: true })
   * ```
   */
  reset: SubmitResetFn<TFormData>
  /**
   * The metadata passed to `handleSubmit` for this submission.
   *
   * If you omit the argument or pass `undefined`, both forms and groups
   * use the form's `onSubmitMeta` value at the start of the submission.
   */
  meta: TSubmitMeta
  /**
   * An abort signal you can pass to cancellable work such as `fetch`.
   * If `onSubmitInvalid` runs for this submission, it receives the same signal.
   *
   * While submission is in progress, the signal aborts if the same form or
   * group unmounts or starts another submission. Field edits leave it active.
   *
   * The callback's `reset` helper aborts the signal only if you set
   * `discardSubmission: true`. Calling `form.reset()` or `group.reset()` aborts
   * it unless you set `keepSubmission: true`.
   *
   * @remarks
   * **Important:** After the signal aborts, the form or group ignores this
   * submission's results when updating its state. `handleSubmit()` still waits
   * for running callbacks and handles their exceptions as usual.
   */
  signal: AbortSignal
}

/** Submitted values, validator outputs, and error helpers shared by client and server forms. */
export interface BaseFormSubmitContext<
  TFormData,
  TValidatorOutputs extends readonly unknown[],
> extends SubmitHelpers<TFormData> {
  /**
   * The form values captured when this submission started, without schema
   * transformations applied.
   *
   * Field edits made while submission is pending do not replace these values.
   * Read transformed validator results from `validatorOutputs`.
   */
  value: TFormData
  /**
   * Outputs from this submission's form validators, in validators array order.
   *
   * - Standard Schemas provide their parsed output data automatically.
   * - Callback validators provide the payload returned with `createOutput`.
   * - Skipped validators contribute `undefined`.
   * - Outputs from earlier change, blur, or mount validation are not reused.
   *
   * @example
   * ```ts
   * formOptions({
   *   defaultValues: { name: '' },
   *   validators: [
   *     {
   *       triggers: [],
   *       run: ({ createOutput, value }) =>
   *         createOutput({ displayName: value.name.trim() }),
   *     },
   *     { triggers: [], run: mySchema },
   *   ],
   *   onSubmit: async ({ validatorOutputs }) => {
   *     const [customData, schemaOutput] = validatorOutputs
   *     await saveProfile(customData.displayName, schemaOutput)
   *   },
   * })
   * ```
   */
  validatorOutputs: TValidatorOutputs
}

/**
 * Gives the form's `onSubmit` callback its submitted values, validator outputs,
 * form API, and error helpers after submission validation succeeds.
 *
 * @typeParam TFormData - Library-managed. Do not specify explicitly.
 * @typeParam TValidatorOutputs - Library-managed. Do not specify explicitly.
 */
export interface FormSubmitContext<
  TFormData,
  TValidatorOutputs extends readonly unknown[],
  TSubmitMeta = undefined,
>
  extends
    BaseFormSubmitContext<TFormData, TValidatorOutputs>,
    BaseSubmitContext<TFormData, TSubmitMeta> {
  /**
   * The form handling this submission.
   *
   * @remarks
   * **Important:** A user may edit fields during submission. `value` and `formApi.state.values` may not
   * be equal.
   */
  formApi: FormApi<TFormData, ScopedErrorTypes<never, never>, TSubmitMeta>
}

/**
 * Handles a form submission after submission validation succeeds.
 *
 * Return a result from `createValidationError` or `createErrorMap`, or a schema
 * parsing result's `errors`, to report validation errors from the submission handler.
 *
 * A returned promise is awaited before submission finishes.
 *
 * @typeParam TFormData - Library-managed. Do not specify explicitly.
 * @typeParam TValidatorOutputs - Library-managed. Do not specify explicitly.
 */
export type FormOptionsOnSubmitFn<
  TFormData,
  TValidatorOutputs extends readonly unknown[],
  TSubmitReturn,
  TSubmitMeta = undefined,
> = (
  context: NoInfer<
    FormSubmitContext<TFormData, TValidatorOutputs, TSubmitMeta>
  >,
) => TSubmitReturn

/**
 * Identifies why a form or form-group submission failed and lets
 * `onSubmitInvalid` suppress its exception.
 */
export interface SubmitInvalidContext<TSubmitMeta = undefined> {
  /** Metadata selected when this submission attempt started. */
  meta: TSubmitMeta
  /**
   * The same signal passed to this attempt's `onSubmit`, if it ran.
   *
   * A newer submission or unmount aborts the signal. Reset also aborts it
   * unless you pass `keepSubmission: true` to the submitting form or group.
   * A running callback is still awaited. Aborting the signal leaves `reason`
   * unchanged and does not automatically suppress exceptions.
   */
  signal: AbortSignal
  /**
   * How submission failed:
   * - `validation` for reported validation errors
   * - `exception` for a thrown value or rejected promise
   */
  reason: 'validation' | 'exception'
  /**
   * Where submission failed:
   * - `validators` failed during field and form or form-group validation
   * - `onSubmit` failed during the `onSubmit` handler
   */
  source: 'validators' | 'onSubmit'
  /**
   * The exception from validation or `onSubmit`. Always `undefined` when
   * `reason` is `validation`.
   *
   * An exception can also be `undefined`; check `reason` to distinguish the cases.
   */
  error: unknown
  /**
   * Prevents this submission's exception from rejecting `handleSubmit()`.
   *
   * Call during `onSubmitInvalid`, before it returns or its returned promise
   * settles. Has no effect when `reason` is `validation`.
   *
   * The submission remains unsuccessful. `handleSubmit()` resolves with any
   * collected validation errors, or an empty array.
   *
   * @remarks
   * **Important:** This does not suppress exceptions thrown or rejected by
   * `onSubmitInvalid` itself.
   */
  preventThrow: () => void
}

/**
 * Gives `onSubmitInvalid` the submitted values, form instance, and details of a
 * validation failure or exception.
 *
 * @remarks
 * **Important:** Handling an exception in `onSubmitInvalid` does not prevent
 * `handleSubmit()` from rejecting. Call `preventThrow()` during the callback
 * to suppress the submission's exception.
 *
 * @typeParam TFormData - Library-managed. Do not specify explicitly.
 * @typeParam TFormError - Library-managed. Do not specify explicitly.
 */
export interface FormSubmitInvalidContext<
  in out TFormData,
  TFormError extends ScopedErrorTypes,
  TSubmitMeta = undefined,
> extends SubmitInvalidContext<TSubmitMeta> {
  /**
   * The form values captured when this submission started, without schema
   * transformations applied.
   *
   * Field edits made while submission is pending do not replace these values.
   */
  value: TFormData
  /** Reset this form while allowing submission to finish. */
  reset: SubmitResetFn<TFormData>
  /**
   * The form whose submission failed. Use `formApi.state` to inspect current
   * values and validation state, including edits made since submission started.
   */
  formApi: ResolvedFormApi<TFormData, FormError<TFormError>, TSubmitMeta>
}

/**
 * Handles validation failures and exceptions during a form submission.
 *
 * Runs for errors reported by field or form validators, validation errors
 * returned from `onSubmit` using its error helpers, and exceptions thrown or
 * rejected during either stage. A returned promise is awaited before
 * `handleSubmit()` settles.
 *
 * If `onSubmit` fails after cancellation, this callback still runs with the
 * attempt's captured values and aborted signal.
 *
 * @remarks
 * **Important:** Setting this callback does not suppress exceptions.
 * Call `preventThrow()` to prevent the submission's exception from rejecting
 * `handleSubmit()`. Exceptions caused in this callback are not caught.
 *
 * @typeParam TFormData - Library-managed. Do not specify explicitly.
 * @typeParam TFormError - Library-managed. Do not specify explicitly.
 *
 * @example
 * ```ts
 * formOptions({
 *   defaultValues: { name: '' },
 *   onSubmit: async ({ value }) => {
 *     await saveProfile(value)
 *   },
 *   onSubmitInvalid: async ({ reason, error, preventThrow }) => {
 *     if (reason === 'exception') {
 *       // Show an error toast
 *       await reportSubmissionError(error)
 *       preventThrow()
 *     }
 *   },
 * })
 *
 *  formOptions({
 *   defaultValues: { name: '' },
 *   onSubmitInvalid: ({ preventThrow }) => {
 *     preventThrow()
 *     // Focus the first element marked as invalid.
 *     document.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
 *   },
 * })
 * ```
 */
export type FormOptionsOnSubmitInvalidFn<
  in out TFormData,
  TFormError extends ScopedErrorTypes,
  TSubmitMeta = undefined,
> = (
  context: FormSubmitInvalidContext<TFormData, TFormError, TSubmitMeta>,
) => Awaitable<void>
