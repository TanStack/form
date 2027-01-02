import type {
  FallbackToValidationIssue,
  ScopedErrorTypes,
} from '../validation/state.public'
import type {
  FormattedValidationError,
  ValidationIssue,
} from '../validation/results/results.public'
import type {
  FormApiFieldMethods,
  FormApiFieldReads,
} from './FormApiFieldMethods.types.public'
import type { FormApiArrayMethods } from './FormApiArrayMethods.types.public'
import type { ReadonlyAtom } from '@tanstack/store'
import type { DynamicValidatorTriggers } from '../pipeline/events.public'

export type FormError<TFormError extends ScopedErrorTypes> =
  FallbackToValidationIssue<
    TFormError extends ScopedErrorTypes<
      infer TError extends ValidationIssue,
      any
    >
      ? TError
      : never
  >

/**
 * Values, validation results and submission status for a form or group.
 *
 * Read `form.state` for the current state or subscribe to `form.store` for
 * updates. Treat the state as read-only. Use form or field methods to
 * change values.
 *
 * @typeParam TFormData - Library-managed. Do not specify explicitly.
 * @typeParam TError - Library-managed. Do not specify explicitly.
 */
export interface FormLikeState<out TFormData, out TError> {
  /** The current values of all fields. */
  readonly values: TFormData
  /**
   * Whether any field is touched.
   *
   * Changing or blurring a field touches it by default. A form submission
   * attempt touches all fields. A group submission attempt touches all fields
   * in that group.
   */
  readonly isTouched: boolean
  /**
   * Whether a change has marked the form or group dirty.
   *
   * Field changes mark the form dirty by default. Changing values back to
   * their defaults leaves the form dirty. Resetting the form clears this flag.
   *
   * Use `isDefaultValue` to check whether the values match their defaults.
   *
   * Opposite of `isPristine`.
   */
  readonly isDirty: boolean
  /**
   * Whether the form or group is pristine.
   *
   * A reset marks the form pristine even if you supply values that differ
   * from the defaults. Use `isDefaultValue` to check for that difference.
   *
   * Opposite of `isDirty`.
   */
  readonly isPristine: boolean
  /**
   * Whether the current values deeply equal `form.defaultValues`.
   *
   * Changing values back to their defaults makes this `true` even if
   * `isDirty` is still `true`.
   */
  readonly isDefaultValue: boolean
  /**
   * Validation issues reported on the form or group by validators and `onSubmit`.
   *
   * Errors reported only on fields or groups can make `isInvalid` true
   * even when this array is empty.
   */
  readonly errors: Array<TError>
  /**
   * Whether there are no known validation errors in this form or group.
   *
   * Errors hidden by `errorVisibility` still count.
   *
   * Opposite of `isInvalid`.
   */
  readonly isValid: boolean
  /**
   * Whether there is a validation error in this form or group.
   *
   * Errors hidden by `errorVisibility` still count.
   *
   * Opposite of `isValid`.
   */
  readonly isInvalid: boolean
  /**
   * Whether the form or group is valid with no pending validation or form submission.
   *
   * Use this to enable a submit button. Also check `isDirty` if you require edits.
   *
   * Equivalent to `isValid && !isValidating && !isSubmitting`.
   *
   * @remarks
   * **Important:** Calling `handleSubmit()` starts a new attempt even when this is `false`.
   */
  readonly canSubmit: boolean
  /**
   * Whether a submission is in progress.
   *
   * This stays `true` throughout the following steps.
   *
   * 1. The form or group validates its fields.
   * 2. The form or group runs its own validators.
   * 3. If validation succeeds, the form or group waits for `onSubmit` to finish.
   * 4. If validation or `onSubmit` fails, the form or group waits for `onSubmitInvalid` to finish.
   *
   * This flag tracks only the current submission attempt.
   */
  readonly isSubmitting: boolean
  /**
   * Whether a submission has completed, successfully or otherwise.
   *
   * This stays `true` during subsequent submission attempts.
   * Use `isSubmitSuccessful` to check the outcome of the last
   * completed submission.
   */
  readonly isSubmitted: boolean
  /**
   * Whether the last completed submission succeeded.
   *
   * Validation must pass and `onSubmit`, if provided, must finish without
   * reporting errors or throwing. A new attempt leaves the previous outcome
   * in place until it finishes. A canceled attempt cannot record an outcome.
   *
   * For forms, the initial outcome can come from `serverState`.
   */
  readonly isSubmitSuccessful: boolean
  /**
   * Whether validation is pending for the form, a group, or a field.
   */
  readonly isValidating: boolean
  /**
   * The number of submission attempts, including failed and canceled
   * attempts. Group submissions have their own counts.
   *
   * Each `handleSubmit()` call increments the count before validation.
   * A reset sets it to zero unless you set `keepSubmissionAttempts: true`.
   */
  readonly submissionAttempts: number
}

export type FormState<
  TFormData,
  TFormError extends ScopedErrorTypes,
> = FormLikeState<TFormData, FormError<TFormError>>

export interface FormLikeReader<
  // Keep `in out`. getFieldValue is affected for union paths otherwise
  in out TFormData,
  out TState extends FormLikeState<TFormData, unknown>,
> extends FormApiFieldReads<TFormData> {
  readonly state: TState
  readonly defaultValues: TFormData
}

export interface FormLike<
  in out TFormData,
  TState extends FormLikeState<TFormData, unknown>,
  TSubmitMeta,
>
  extends
    FormLikeReader<TFormData, TState>,
    FormApiFieldMethods<TFormData>,
    FormApiArrayMethods<TFormData> {
  store: ReadonlyAtom<TState>
  validate: ValidateFn<TFormData>
  reset: ResetFn<TFormData>
  handleSubmit: HandleSubmitFn<TFormData, TSubmitMeta>
}

/**
 * What to keep when calling `form.reset()` or `group.reset()`.
 *
 * Resetting the entire form always clears each group's submission
 * outcome and attempt count.
 */
export interface FormResetOptions {
  /**
   * Whether to keep the existing defaults when you supply new values.
   * If `true`, the next `reset()` restores those defaults.
   *
   * @default false
   */
  keepDefaultValues?: boolean
  /**
   * Whether to keep the last submission outcome and allow a running
   * submission callback to update it.
   *
   * A reset still cancels an attempt that is validating. To keep the
   * attempt count too, set `keepSubmissionAttempts: true`.
   *
   * @default false
   */
  keepSubmission?: boolean
  /**
   * Whether to keep the submission attempt count, independently of
   * `keepSubmission`. A nonzero count keeps all affected fields touched.
   *
   * @default false
   */
  keepSubmissionAttempts?: boolean
}

/**
 * Options for the `reset` helper passed to submission callbacks.
 *
 * By default, the helper lets the submission record its outcome and
 * resets the attempt count to zero.
 */
export interface SubmitResetOptions {
  /**
   * Whether to keep the existing defaults when you supply new values.
   * If `true`, the next `reset()` restores those defaults.
   *
   * @default false
   */
  keepDefaultValues?: boolean
  /**
   * Whether to clear the submission outcome and prevent this attempt
   * from recording a new one.
   *
   * @remarks
   * **Important:** Setting this to `true` disables further calls to this
   * attempt's `reset` helper. On the client, it also aborts the signal
   * of the running submission callback.
   *
   * @default false
   */
  discardSubmission?: boolean
  /**
   * Whether to keep the submission attempt count, even if you discard
   * the outcome. A nonzero count keeps all affected fields touched.
   *
   * @default false
   */
  keepSubmissionAttempts?: boolean
}

/**
 * Resets the submitting form or group and lets the submission record
 * its outcome by default.
 *
 * Call `reset()` to restore the current defaults. Values you pass become
 * the new defaults unless you set `keepDefaultValues: true`. The attempt
 * count returns to zero unless you set `keepSubmissionAttempts: true`.
 *
 * On the client, you can still use this helper after submission finishes.
 * It stops working when another attempt starts, the form or group unmounts,
 * or a reset discards the submission. On the server, the reset takes effect
 * when the form applies the result.
 *
 * @remarks
 * **Important:** Setting `discardSubmission: true` clears the outcome and
 * disables further calls to this helper. On the client, it also aborts
 * the running callback's signal.
 *
 * @typeParam TValue - Library-managed. Do not specify explicitly.
 */
export type SubmitResetFn<in out TValue> = (
  values?: TValue,
  options?: SubmitResetOptions,
) => void

/**
 * Runs the form validators enabled for `'change'` or `'blur'` and updates
 * errors on the form and fields. Field validators do not run.
 *
 * @returns The issues and field error maps from the validators that ran.
 * @typeParam TFormData - Library-managed. Do not specify explicitly.
 */
export type ValidateFn<TFormData> = (
  signal: DynamicValidatorTriggers,
) => Promise<Array<FormattedValidationError<TFormData>>>

/**
 * Validates the captured form values and calls `onSubmit` if validation passes.
 *
 * Field validators run before form validators. The form waits for `onSubmit`
 * and, on failure, `onSubmitInvalid`.
 *
 * Exceptions from validation or `onSubmit`
 * reject the promise unless `onSubmitInvalid` calls `preventThrow()`.
 *
 * @remarks
 * **Important:** An empty array does not guarantee success. A new attempt,
 * unmount, or reset during validation cancels the attempt and resolves its
 * promise with `[]`. Once callbacks start, the promise waits for them even
 * if the attempt is canceled.
 *
 * @param meta - Metadata for this attempt. Omitting it or passing `undefined`
 * uses the form's current `onSubmitMeta`.
 * @returns A flat array of issues and error maps from validation and `onSubmit`.
 * @typeParam TFormData - Library-managed. Do not specify explicitly.
 * @typeParam TSubmitMeta - Library-managed. Do not specify explicitly.
 */
export type HandleSubmitFn<out TFormData, in TSubmitMeta = undefined> = (
  meta?: TSubmitMeta,
) => Promise<Array<FormattedValidationError<TFormData>>>

/**
 * Restores the form's defaults or replaces its values. Clears errors and
 * field metadata, marks the form pristine, and cancels pending validation.
 *
 * Replacement values become the new defaults unless you set
 * `keepDefaultValues: true`. By default, reset also clears the submission
 * outcome and attempt count.
 *
 * @remarks
 * **Important:** Reset aborts a running submission callback's signal unless
 * you set `keepSubmission: true`. Reset returns immediately, but
 * `handleSubmit()` still waits for the callback.
 *
 * @typeParam TFormData - Library-managed. Do not specify explicitly.
 */
export type ResetFn<in out TFormData> = (
  values?: TFormData,
  opts?: FormResetOptions,
) => void

export interface BaseFormReader {
  /** The form's current values, validation results, and submission status. */
  readonly state: FormState<unknown, ScopedErrorTypes>
  /** The values that `reset()` restores and `isDefaultValue` compares against. */
  readonly defaultValues: unknown
  /**
   * The identifier supplied through `formId` or generated when the form was created.
   */
  readonly formId: string
}

export interface FormReader<
  in out TFormData,
  out TError,
> extends FormLikeReader<TFormData, FormLikeState<TFormData, TError>> {
  readonly formId: string
}

/**
 * The operations shared by all forms, regardless of their values,
 * errors, or submission metadata.
 *
 * You can read and subscribe to state, restore defaults, validate, and
 * submit. You cannot supply replacement values or override submission
 * metadata through this type.
 */
export interface BaseFormApi extends BaseFormReader {
  /**
   * A read-only {@link https://tanstack.com/store/latest/docs/overview | TanStack Store}
   * containing the form's current state.
   *
   * Use this store to subscribe to changes in the form's state.
   */
  readonly store: ReadonlyAtom<FormState<unknown, ScopedErrorTypes>>
  /**
   * Restores the form's defaults, clears errors and field metadata, and
   * cancels pending validation.
   *
   * By default, reset clears the submission outcome and attempt count.
   * Pass `undefined` as the first argument to supply reset options.
   *
   * @example
   * ```ts
   * // Restore defaults and clear the submission outcome.
   * form.reset()
   *
   * // Restore defaults and keep the submission outcome.
   * form.reset(undefined, { keepSubmission: true })
   * ```
   */
  reset: (values?: undefined, opts?: FormResetOptions) => void

  /**
   * Runs the form validators enabled for `'change'` or `'blur'`.
   *
   * Form validators can update both form and field errors. This method
   * skips field validators. Use `handleSubmit()` to run both field and
   * form validation for submission.
   *
   * @returns A flat array of issues and error maps from the validators
   * that ran. String errors become issue objects. Error maps retain
   * their field paths.
   */
  validate: ValidateFn<unknown>

  /**
   * Validates the current values and calls `onSubmit` if validation passes.
   *
   * Each call captures the current values and the form's `onSubmitMeta`,
   * touches all fields, and cancels any previous form submission still
   * in progress. Later edits do not change the captured values.
   *
   * Field validators run before form validators. The form waits for
   * `onSubmit` and, on failure, `onSubmitInvalid`. Exceptions from validation
   * or `onSubmit` reject the promise unless `onSubmitInvalid` calls
   * `preventThrow()`.
   *
   * @remarks
   * **Important:** An empty array does not guarantee success. Cancellation
   * during validation resolves the promise with `[]`. Once callbacks start,
   * cancellation aborts their signal and prevents their results from
   * updating form state. The promise still waits for them.
   *
   * @returns The issues and error maps from validation and `onSubmit`.
   */
  handleSubmit: HandleSubmitFn<unknown, never>
}

/**
 * The API for reading form state, updating fields and arrays, validating,
 * resetting, and submitting a form.
 *
 * This extends {@link BaseFormApi} with methods for working with specific
 * field paths and values.
 *
 * @typeParam TFormData - Library-managed. Do not specify explicitly.
 * @typeParam TFormError - Library-managed. Do not specify explicitly.
 * @typeParam TSubmitMeta - Library-managed. Do not specify explicitly.
 */
export interface FormApi<
  in out TFormData,
  in out TFormError extends ScopedErrorTypes,
  TSubmitMeta = undefined,
> extends ResolvedFormApi<TFormData, FormError<TFormError>, TSubmitMeta> {}

export interface ResolvedFormApi<
  in out TFormData,
  out TError extends ValidationIssue,
  TSubmitMeta,
>
  extends
    BaseFormApi,
    FormReader<TFormData, TError>,
    FormLike<TFormData, FormLikeState<TFormData, TError>, TSubmitMeta> {
  /**
   * A read-only {@link https://tanstack.com/store/latest/docs/overview | TanStack Store}
   * containing the form's current state.
   *
   * Use this store to subscribe to changes in the form's state.
   */
  store: ReadonlyAtom<FormLikeState<TFormData, TError>>
  /**
   * The form's current values, validation results, and submission status.
   *
   * Use form or field methods to update values. Subscribe to `form.store`
   * to observe changes.
   */
  readonly state: FormLikeState<TFormData, TError>
  /**
   * The values that `reset()` restores and `isDefaultValue` compares against.
   *
   * Calling `reset(values)` replaces these defaults unless you set
   * `keepDefaultValues: true`.
   */
  readonly defaultValues: TFormData
  /**
   * The form's identifier. If you omit `formId`, the form generates one
   * when created. It keeps that identifier until you supply a new one.
   */
  readonly formId: string

  /**
   * Runs the form validators enabled for `'change'` or `'blur'`.
   *
   * Form validators can update both form and field errors. This method
   * skips field validators. Use `handleSubmit()` to run both field and
   * form validation for submission.
   *
   * @param signal - The event to use when selecting validators.
   * @returns A flat array of issues and error maps from the validators
   * that ran. String errors become issue objects. Error maps retain
   * their field paths.
   */
  validate: ValidateFn<TFormData>

  /**
   * Validates the current values and calls `onSubmit` if validation passes.
   *
   * Each call starts a new attempt, cancels any pending form submission,
   * and marks all fields as touched. Later edits do not cancel the attempt
   * or change its captured values. Group submissions run independently.
   *
   * Field validators run before form validators. Validators run on submit
   * by default, regardless of their `triggers`. Use `skipOnSubmit` to opt out.
   *
   * The form waits for `onSubmit` and stores errors it returns through
   * `createValidationError` or `createErrorMap`. If validation or `onSubmit`
   * fails, the form waits for `onSubmitInvalid`. Exceptions reject the
   * promise unless `onSubmitInvalid` calls `preventThrow()`.
   *
   * @remarks
   * **Important:** An empty array does not guarantee success. Cancellation
   * during validation resolves the promise with `[]`. Once callbacks start,
   * cancellation aborts their signal and prevents their results from
   * updating form state. The promise still waits for them.
   *
   * Unmounting or resetting the form also cancels the attempt. To keep a
   * running callback's outcome when resetting, pass `keepSubmission: true`.
   *
   * @param meta - Metadata for this attempt. Omitting it or passing
   * `undefined` uses the form's current `onSubmitMeta`.
   * @returns A flat array of issues and error maps from field and form
   * validation and `onSubmit`. String errors become issue objects.
   *
   * @example
   * ```ts
   * // Configure the default submission intent.
   * type Meta = { intent: 'save' | 'publish' }
   * formOptions({
   *   defaultValues: { title: '' },
   *   onSubmitMeta: { intent: 'save' } as Meta,
   *   onSubmit: async ({ value, meta }) => {
   *     await saveArticle(value, meta.intent)
   *   },
   * })
   *
   * // Save a draft using the default intent.
   * await form.handleSubmit()
   *
   * // Override the intent for this submission only.
   * await form.handleSubmit({ intent: 'publish' })
   * ```
   */
  handleSubmit: HandleSubmitFn<TFormData, TSubmitMeta>
  /**
   * Restores the current defaults or replaces the form's values. Clears
   * field metadata and errors, cancels pending validation, and marks the
   * form pristine.
   *
   * Values you supply become the new defaults unless you set
   * `keepDefaultValues: true`.
   *
   * By default, reset clears the submission outcome and sets
   * `submissionAttempts` to zero. Set `keepSubmission` to keep the outcome
   * and `keepSubmissionAttempts` to keep the count. A form reset always
   * clears both for every group.
   *
   * @remarks
   * **Important:** Reset aborts a running submission callback's signal and
   * prevents its result from updating the form unless you set
   * `keepSubmission: true`. Reset returns immediately. `handleSubmit()`
   * still waits for the callback.
   *
   * @example
   * ```ts
   * // Discard edits and restore the current defaults.
   * form.reset()
   *
   * // Make the saved values the defaults for future resets.
   * form.reset(savedValues)
   *
   * // Load a draft that the next reset() will discard.
   * form.reset(draft, { keepDefaultValues: true })
   *
   * // Restore defaults and keep the submission outcome.
   * form.reset(undefined, { keepSubmission: true })
   * ```
   */
  reset: ResetFn<TFormData>
}
