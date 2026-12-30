import type {
  FallbackToValidationIssue,
  ScopedErrorTypes,
  ToFormGroupErrorTypes,
} from '../validation/state.public'
import type {
  FormApi,
  HandleSubmitFn,
  ResetFn,
  SubmitResetFn,
} from '../FormApi/FormApi.public'
import type {
  BaseSubmitContext,
  SubmitInvalidContext,
} from '../FormApi/formSubmit.public'
import type {
  FormGroupValidator,
  FormGroupValidators,
  ToFormGroupOutputs,
} from '../pipeline/validation/validation.public'
import type { Awaitable } from '../types.public'
import type { SubmitMetaOf } from '../types.lib'
import type { ReadonlyAtom } from '@tanstack/store'
import type { DynamicValidatorTriggers } from '../pipeline/events.public'
import type { FormattedValidationError } from '../validation/results/results.public'

/**
 * The submitted group values, validator outputs, and helpers available
 * in the group's `onSubmit` callback.
 *
 * The error helpers report errors on the group and its fields. Field paths
 * in error maps and Standard Schema issues are relative to the group.
 *
 * @typeParam TFormData - Library-managed. Do not specify explicitly.
 * @typeParam TGroupValue - Library-managed. Do not specify explicitly.
 * @typeParam TOutputs - Library-managed. Do not specify explicitly.
 * @typeParam TGroupError - Library-managed. Do not specify explicitly.
 * @typeParam TFormError - Library-managed. Do not specify explicitly.
 * @typeParam TSubmitMeta - Library-managed. Do not specify explicitly.
 */
export interface FormGroupSubmitContext<
  in out TFormData,
  in out TGroupValue,
  out TOutputs,
  in out TGroupError extends ScopedErrorTypes,
  in out TFormError extends ScopedErrorTypes,
  TSubmitMeta = undefined,
> extends BaseSubmitContext<TGroupValue, TSubmitMeta> {
  /**
   * The group values captured when submission started, before any schema
   * transformations.
   *
   * Later edits do not change these values. Use `validatorOutputs` for
   * the parsed values from group validators.
   */
  value: TGroupValue
  /**
   * The form that contains the group. Its current values can include
   * edits made after submission started.
   */
  formApi: FormApi<TFormData, TFormError, TSubmitMeta>
  /**
   * The group handling this submission. Use `groupApi.value` for the
   * current values and `value` for the submitted values.
   */
  groupApi: FormGroupApi<
    TGroupValue,
    TGroupError,
    FormApi<TFormData, TFormError, TSubmitMeta>
  >
  /**
   * The outputs from this submission's group validators, in the same
   * order as `validators`.
   *
   * - A Standard Schema supplies its parsed data.
   * - A validator function supplies the value it returns through `createOutput`.
   * - A validator that skips submission or returns no output contributes
   *   `undefined`, even if it produced an output on an earlier event.
   *
   * @example
   * ```ts
   * {
   *   validators: [
   *     {
   *       triggers: [],
   *       run: ({ createOutput, value }) => createOutput(value.name.trim()),
   *     },
   *     { triggers: [], run: mySchema },
   *   ],
   *   onSubmit: async ({ validatorOutputs }) => {
   *     const [trimmedName, parsedProfile] = validatorOutputs
   *     await saveProfile(trimmedName, parsedProfile)
   *   },
   * }
   * ```
   */
  validatorOutputs: TOutputs
}

/**
 * The submitted values and failure details available in the group's
 * `onSubmitInvalid` callback.
 *
 * Use `source` to distinguish validator failures from `onSubmit` failures.
 * When `reason` is `'exception'`, `error` contains the thrown value.
 *
 * @typeParam TFormData - Library-managed. Do not specify explicitly.
 * @typeParam TGroupValue - Library-managed. Do not specify explicitly.
 * @typeParam TGroupError - Library-managed. Do not specify explicitly.
 * @typeParam TFormError - Library-managed. Do not specify explicitly.
 * @typeParam TSubmitMeta - Library-managed. Do not specify explicitly.
 */
export interface FormGroupSubmitInvalidContext<
  in out TFormData,
  in out TGroupValue,
  in out TGroupError extends ScopedErrorTypes,
  in out TFormError extends ScopedErrorTypes,
  TSubmitMeta = undefined,
> extends SubmitInvalidContext<TSubmitMeta> {
  /**
   * Resets the group and lets this attempt record its failure by default.
   *
   * Pass new values to replace the group's defaults. Set
   * `keepSubmissionAttempts: true` to keep the attempt count and leave
   * the group's fields touched.
   *
   * @remarks
   * **Important:** Setting `discardSubmission: true` clears the outcome,
   * aborts the callback's signal, and disables further calls to this helper.
   */
  reset: SubmitResetFn<TGroupValue>
  /**
   * The group values captured at the start of the failed attempt.
   * Later edits do not change these values.
   */
  value: TGroupValue
  /** The form that contains the group. */
  formApi: FormApi<TFormData, TFormError, TSubmitMeta>
  /**
   * The group whose submission failed. Its current `value` can include
   * edits made after submission started.
   */
  groupApi: FormGroupApi<
    TGroupValue,
    TGroupError,
    FormApi<TFormData, TFormError, TSubmitMeta>
  >
}

/**
 * Handles a group submission after field and group validation pass.
 *
 * The group waits for the callback to finish. Return errors through
 * `createValidationError` or `createErrorMap` to report a validation failure.
 * Field paths are relative to the group.
 *
 * @typeParam TFormData - Library-managed. Do not specify explicitly.
 * @typeParam TGroupValue - Library-managed. Do not specify explicitly.
 * @typeParam TGroupValidators - Library-managed. Do not specify explicitly.
 * @typeParam TFormError - Library-managed. Do not specify explicitly.
 * @typeParam TSubmitReturn - Library-managed. Do not specify explicitly.
 * @typeParam TSubmitMeta - Library-managed. Do not specify explicitly.
 */
export type FormGroupSubmitFn<
  in out TFormData,
  in out TGroupValue,
  in out TGroupValidators extends FormGroupValidators<
    TGroupValue,
    NoInfer<TSubmitMeta>
  >,
  in out TFormError extends ScopedErrorTypes,
  out TSubmitReturn,
  TSubmitMeta = undefined,
> = (
  context: FormGroupSubmitContext<
    TFormData,
    TGroupValue,
    ToFormGroupOutputs<NoInfer<TGroupValidators>>,
    ToFormGroupErrorTypes<NoInfer<TGroupValidators>, never>,
    TFormError,
    TSubmitMeta
  >,
) => TSubmitReturn

/**
 * Handles validation errors and exceptions from field validators,
 * group validators, or the group's `onSubmit` callback.
 *
 * `group.handleSubmit()` waits for this callback to finish.
 *
 * @remarks
 * **Important:** Call `preventThrow()` to keep the original exception from
 * rejecting `group.handleSubmit()`. Exceptions from this callback still
 * reject the promise.
 *
 * @typeParam TFormData - Library-managed. Do not specify explicitly.
 * @typeParam TGroupValue - Library-managed. Do not specify explicitly.
 * @typeParam TGroupError - Library-managed. Do not specify explicitly.
 * @typeParam TFormError - Library-managed. Do not specify explicitly.
 * @typeParam TSubmitMeta - Library-managed. Do not specify explicitly.
 */
export type FormGroupOnSubmitInvalidFn<
  TFormData,
  TGroupValue,
  TGroupError extends ScopedErrorTypes,
  TFormError extends ScopedErrorTypes,
  TSubmitMeta = undefined,
> = (
  context: FormGroupSubmitInvalidContext<
    TFormData,
    TGroupValue,
    TGroupError,
    TFormError,
    TSubmitMeta
  >,
) => Awaitable<void>

/**
 * Options for validating and submitting part of a form independently.
 *
 * @typeParam TFormData - Library-managed. Do not specify explicitly.
 * @typeParam TGroupName - Library-managed. Do not specify explicitly.
 * @typeParam TGroupValue - Library-managed. Do not specify explicitly.
 * @typeParam TGroupValidators - Library-managed. Do not specify explicitly.
 * @typeParam TFormError - Library-managed. Do not specify explicitly.
 * @typeParam TSubmitReturn - Library-managed. Do not specify explicitly.
 * @typeParam TSubmitMeta - Library-managed. Do not specify explicitly.
 */
export interface FormGroupOptions<
  in out TFormData,
  in out TGroupName,
  in out TGroupValue,
  in out TGroupValidators extends FormGroupValidators<
    TGroupValue,
    NoInfer<TSubmitMeta>
  >,
  in out TFormError extends ScopedErrorTypes,
  in out TSubmitReturn = void,
  TSubmitMeta = undefined,
> {
  /** The form that supplies the group's values and defaults. */
  form: FormApi<TFormData, TFormError, TSubmitMeta>
  /**
   * The field path in the form that identifies the group.
   *
   * For example, a group named `guestDetails` reads its values from
   * `form.state.values.guestDetails`.
   *
   * @remarks
   * **Important:** The group occupies this field path. Do not mount a
   * separate field at the same path or nest one form group inside another.
   */
  name: TGroupName

  // FormOptions-style inference from each validator's triggers could be added
  // here. If so, we should think about the firing timing of them. Could go with a form approach.

  /**
   * Validators for the group's values. Each `run` accepts a validator
   * function or a Standard Schema.
   *
   * Use `triggers` to select events such as `'change'` or `'blur'`.
   * Validators run on group submission by default, even with `triggers: []`.
   * Use `skipOnSubmit` to opt out. Field paths in errors are relative to
   * the group.
   *
   * @remarks
   * **Important:** Keep the number of validators constant. Use conditions
   * to control when a validator runs.
   *
   * @example
   * ```ts
   * {
   *   form,
   *   name: 'guestDetails',
   *   validators: [
   *     {
   *       triggers: ['blur'],
   *       run: ({ value }) => {
   *         if (!value.name.trim()) {
   *           return { fields: { name: 'Enter a guest name' } }
   *         }
   *       },
   *     },
   *     { triggers: [], run: guestSchema },
   *   ],
   * }
   * ```
   */
  validators?: {
    // The intersection really helps type instantiations, while
    // the exclude part helps with additional properties not being swallowed silently.
    // It's weird, but it works.
    [K in keyof TGroupValidators]: TGroupValidators[K] &
      Record<
        Exclude<
          keyof TGroupValidators[K],
          keyof FormGroupValidator<TGroupValue, NoInfer<TSubmitMeta>>
        >,
        never
      >
  }
  /**
   * Called with the submitted group values after field and group
   * validation pass. The group waits for the callback to finish.
   *
   * Return errors through `createValidationError` or `createErrorMap` to
   * report a failure. Field paths are relative to the group. Returning
   * an empty error map counts as success.
   *
   * @example
   * ```ts
   * {
   *   form,
   *   name: 'guestDetails',
   *   onSubmit: async ({ value, createErrorMap }) => {
   *     if (await nameIsTaken(value.name)) {
   *       const errors = createErrorMap()
   *       errors.addFieldError('name', 'Name is already taken')
   *       return errors
   *     }
   *     await saveGuest(value)
   *   },
   * }
   * ```
   */
  onSubmit?: FormGroupSubmitFn<
    TFormData,
    TGroupValue,
    TGroupValidators,
    TFormError,
    TSubmitReturn,
    NoInfer<TSubmitMeta>
  >
  /**
   * Called when a field validator, group validator, or the group's
   * `onSubmit` callback reports errors or throws. The group waits for
   * this callback to finish.
   *
   * @remarks
   * **Important:** Exceptions reject `group.handleSubmit()` unless you
   * call `preventThrow()`. Exceptions from this callback still reject
   * the promise.
   *
   * @example
   * ```ts
   * {
   *   onSubmitInvalid: ({ reason, error, preventThrow }) => {
   *     if (reason === 'exception') {
   *       showSubmissionError(error)
   *       preventThrow()
   *     }
   *   },
   * }
   * ```
   */
  onSubmitInvalid?:
    | FormGroupOnSubmitInvalidFn<
        TFormData,
        TGroupValue,
        NoInfer<ToFormGroupErrorTypes<TGroupValidators, TSubmitReturn>>,
        TFormError,
        NoInfer<TSubmitMeta>
      >
    // explicit undefined is tsconfig-dependent, so leave this
    | undefined
}

/**
 * The group's current values, validation results, and submission state.
 *
 * @typeParam TGroupValue - Library-managed. Do not specify explicitly.
 * @typeParam TGroupError - Library-managed. Do not specify explicitly.
 */
export interface FormGroupState<
  in out TGroupValue,
  in out TGroupError extends ScopedErrorTypes,
> {
  /** The current values of the fields in the group. */
  values: TGroupValue
  /** Field metadata for the group's path in the form. */
  meta: unknown
  /**
   * Validation issues reported on the group by its validators and
   * `onSubmit` callback.
   *
   * Errors reported only on fields can make `isInvalid` true even when
   * this array is empty.
   */
  errors: Array<FallbackToValidationIssue<TGroupError['selfError']>>
  /**
   * Whether any field in the group is touched.
   *
   * Changing or blurring a field touches it by default. A group submission
   * attempt touches all fields in the group. A form submission attempt
   * touches all fields in the form.
   */
  isTouched: boolean
  /**
   * Whether a change has marked the group dirty.
   *
   * Field changes in the group mark it dirty by default. Changing values
   * back to their defaults leaves the group dirty. Resetting the group
   * or the form clears this flag.
   *
   * Opposite of `isPristine`.
   */
  isDirty: boolean
  /**
   * Whether the group has not been marked dirty.
   *
   * A reset marks the group pristine even if you supply values that
   * differ from the defaults.
   *
   * Opposite of `isDirty`.
   */
  isPristine: boolean
  /**
   * Whether the group and its fields have no known validation errors.
   *
   * Errors hidden by `errorVisibility` still count.
   *
   * Opposite of `isInvalid`.
   */
  isValid: boolean
  /**
   * Whether the group or any of its fields has a validation error.
   *
   * Errors hidden by `errorVisibility` still count.
   *
   * Opposite of `isValid`.
   */
  isInvalid: boolean
  /**
   * Whether the group is valid with no pending validation in the group
   * and no group submission in progress.
   *
   * Use this to enable a group submit button. Also check `isDirty` if you
   * require edits.
   *
   * Equivalent to `isValid && !isValidating && !isSubmitting`.
   *
   * @remarks
   * **Important:** Calling `group.handleSubmit()` starts a new attempt
   * even when this is `false`.
   */
  canSubmit: boolean
  /**
   * Whether a group submission is in progress.
   *
   * This stays `true` while the group validates its fields, runs its own
   * validators, and waits for `onSubmit` or `onSubmitInvalid` to finish.
   *
   * This flag tracks only the group's current submission attempt.
   */
  isSubmitting: boolean
  /**
   * Whether a group submission has completed, successfully or otherwise.
   *
   * This stays `true` during subsequent attempts. Use `isSubmitSuccessful`
   * to check the outcome of the last completed group submission.
   */
  isSubmitted: boolean
  /**
   * Whether the last completed group submission succeeded.
   *
   * Validation must pass and `onSubmit`, if provided, must finish without
   * reporting errors or throwing. A new attempt leaves the previous outcome
   * in place until it finishes. A canceled attempt cannot record an outcome.
   */
  isSubmitSuccessful: boolean
  /** Whether validation is pending for the group or any of its fields. */
  isValidating: boolean
  /**
   * The number of group submission attempts, including failed and canceled
   * attempts. Submitting the form does not increment this count.
   *
   * Each `group.handleSubmit()` call increments the count before validation.
   * A group reset sets it to zero unless you set `keepSubmissionAttempts: true`.
   * A form reset always clears the group's count.
   */
  submissionAttempts: number
}

/**
 * Access to the values and state of part of a form. Use the group to
 * validate, submit, or reset its fields independently.
 *
 * @typeParam TGroupValue - Library-managed. Do not specify explicitly.
 * @typeParam TGroupError - Library-managed. Do not specify explicitly.
 * @typeParam TForm - Library-managed. Do not specify explicitly.
 */
export interface FormGroupApi<
  in out TGroupValue,
  in out TGroupError extends ScopedErrorTypes,
  in out TForm,
> {
  /** The form that contains the group. */
  readonly form: TForm
  /**
   * The group's current field path in the form. For a group attached to
   * an array item, the index changes when the item moves.
   */
  readonly name: string

  /** A read-only TanStack Store you can subscribe to for group state changes. */
  store: ReadonlyAtom<FormGroupState<TGroupValue, TGroupError>>
  /** The group's current values, validation results, and submission status. */
  readonly state: FormGroupState<TGroupValue, TGroupError>
  /** The group's current values. Equivalent to `group.state.values`. */
  readonly value: TGroupValue
  /**
   * Runs the group validators enabled for `'change'` or `'blur'`.
   *
   * Group validators can update errors on the group and its fields.
   * This method skips field and form validators. Use `group.handleSubmit()`
   * to run both field and group validation for submission.
   *
   * @param signal - The event to use when selecting validators.
   * @returns A flat array of issues and error maps from the validators
   * that ran. String errors become issue objects. Field paths in error
   * maps are relative to the group.
   */
  validate: (
    signal: DynamicValidatorTriggers,
  ) => Promise<Array<FormattedValidationError<TGroupValue>>>
  /**
   * Validates the group's current values and calls the group's `onSubmit`
   * if validation passes.
   *
   * Each call cancels any pending submission for this group and touches
   * all fields in the group. Later edits do not cancel the attempt or
   * change its captured values. The form and other groups submit independently.
   *
   * Field validators run before group validators. Both run on submission
   * by default, regardless of their `triggers`. Use `skipOnSubmit` to opt out.
   *
   * The group waits for `onSubmit` and stores errors it returns through
   * `createValidationError` or `createErrorMap`. If validation or `onSubmit`
   * fails, the group waits for `onSubmitInvalid`. Exceptions reject the
   * promise unless `onSubmitInvalid` calls `preventThrow()`.
   *
   * @remarks
   * **Important:** An empty array does not guarantee success. Cancellation
   * during validation resolves the promise with `[]`. Once callbacks start,
   * cancellation aborts their signal and prevents their results from
   * updating group state. The promise still waits for them.
   *
   * Unmounting or resetting the group or form also cancels the attempt.
   * To keep a running callback's outcome when resetting the group, pass
   * `keepSubmission: true` to `group.reset()`.
   *
   * @param meta - Metadata for this attempt. Omitting it or passing
   * `undefined` uses the form's current `onSubmitMeta`.
   * @returns A flat array of issues and error maps from field and group
   * validation and the group's `onSubmit`. Field paths are relative to
   * the group.
   *
   * @example
   * ```ts
   * // Configure the default intent on the form.
   * type Meta = { intent: 'save' | 'continue' }
   * formOptions({
   *   defaultValues: { guestDetails: { name: '' } },
   *   onSubmitMeta: { intent: 'save' } as Meta,
   * })
   *
   * // Submit the group with the form's default intent.
   * await group.handleSubmit()
   *
   * // Override the intent for this group submission only.
   * await group.handleSubmit({ intent: 'continue' })
   * ```
   */
  handleSubmit: HandleSubmitFn<TGroupValue, SubmitMetaOf<TForm>>
  /**
   * Restores the group's defaults or replaces its values. Cancels pending
   * group and field validation, clears errors from the group's validators
   * and `onSubmit`, and marks the group pristine.
   *
   * Values you supply become the new defaults at the group's path in the
   * form unless you set `keepDefaultValues: true`.
   *
   * By default, reset clears the group's submission outcome and sets
   * `submissionAttempts` to zero. Set `keepSubmission` to keep the outcome
   * and `keepSubmissionAttempts` to keep the count. A nonzero group or
   * form attempt count keeps all fields in the group touched.
   *
   * @remarks
   * **Important:** Reset aborts a running group submission callback's
   * signal and prevents its result from updating the group unless you
   * set `keepSubmission: true`. Reset returns immediately.
   * `group.handleSubmit()` still waits for the callback.
   *
   * @example
   * ```ts
   * // Discard edits to this group.
   * group.reset()
   *
   * // Make the saved values the group's new defaults.
   * group.reset(savedGuest)
   *
   * // Load a draft that the next reset() will discard.
   * group.reset(draftGuest, { keepDefaultValues: true })
   *
   * // Restore defaults and keep the group's submission outcome.
   * group.reset(undefined, { keepSubmission: true })
   * ```
   */
  reset: ResetFn<TGroupValue>
}
