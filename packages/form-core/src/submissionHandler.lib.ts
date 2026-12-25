import { batch, createAtom } from '@tanstack/store'
import {
  applyServerSubmission,
  isServerSubmitResult,
} from './FormApi/formServerState.lib'
import { SubmissionAttempt } from './submissionAttempt.lib'
import { definedOr, getBy, nameToFieldNodeSegments, setBy } from './utils.lib'
import {
  getParsedValidationErrors,
  getValidationErrors,
  isErrorResult,
} from './validation/results/errors.lib'
import {
  createSubmitHelpers,
  isSubmitError,
  submitErrorSymbol,
} from './submissionError.lib'
import type { FormResetOptions, SubmitResetFn } from './FormApi/FormApi.public'
import type { ServerSubmitResult } from './FormApi/formServerState.public'
import type { SubmissionInput } from './submissionAttempt.lib'
import type {
  AnyInternalFieldApi,
  InternalFieldValidatorInstance,
} from './FieldApi/FieldApi.lib'
import type {
  InternalFormApi,
  InternalFormValidatorInstance,
} from './FormApi/FormApi.lib'
import type {
  FormSubmitContext,
  SubmitInvalidContext,
} from './FormApi/formSubmit.public'
import type {
  InternalFormGroupApi,
  InternalGroupValidatorInstance,
} from './FormGroupApi/FormGroupApi.lib'
import type { DeepKeys, DeepValue } from './deep-keys.public'
import type { AnyValidatorInstance } from './pipeline/validation/ValidatorInstance.lib'
import type { ClientValidationRun } from './pipeline/validation/clientValidation.lib'
import type {
  FormGroupValidators,
  ToFormGroupOutputs,
} from './pipeline/validation/validation.public'
import type { Awaitable } from './types.public'
import type { ScopedErrorTypes } from './validation/state.public'
import type {
  FormValidationResult,
  FormattedValidationError,
} from './validation/results/results.public'
import type { NameSegment, NameSegments } from './utils.lib'
import type { Atom, ReadonlyAtom } from '@tanstack/store'

type SubmissionContext<TValue> = Omit<
  FormSubmitContext<TValue, Array<unknown>, unknown>,
  'formApi'
>

type FieldRuns = Array<
  ClientValidationRun<InternalFieldValidatorInstance> | undefined
>

export interface SubmissionStateAtoms {
  isSubmitting: ReadonlyAtom<boolean>
  isSubmitted: ReadonlyAtom<boolean>
  isSubmitSuccessful: ReadonlyAtom<boolean>
  submissionAttempts: ReadonlyAtom<number>
}

export type FormSubmissionHandler<TFormData> = SubmissionHandler<
  TFormData,
  InternalFormValidatorInstance
>

export type FormGroupSubmissionHandler<TGroupValue> = SubmissionHandler<
  TGroupValue,
  InternalGroupValidatorInstance
>

/**
 * Connects shared submission handling to form or group validation, callbacks,
 * and error state.
 */
interface SubmissionHandlerAdapter<
  TValue,
  TInstance extends AnyValidatorInstance,
> {
  reset: (values: TValue | undefined, options: FormResetOptions) => void
  capture: (submitMeta: unknown) => SubmissionInput
  /** Updates owner-specific state in the same batch as attempt registration. */
  onStart?: () => void
  /** Notifies submit listeners before field submit events and validation. */
  notifySubmit?: (submitMeta: unknown) => void
  /**
   * Starts form or group submit validation after field validation.
   * `hasFailed` indicates whether field validation produced errors.
   */
  runValidation: (
    submission: SubmissionAttempt<FormattedValidationError<TValue>>,
    hasFailed: boolean,
  ) => ClientValidationRun<TInstance> | undefined
  /**
   * Invokes the configured `onSubmit` callback of the form or form group.
   *
   * You do not need to parse the result, simply forward it.
   */
  onSubmit: (context: SubmissionContext<TValue>) => unknown
  /**
   * Invokes the form or group's `onSubmitInvalid` callback.
   *
   * The returned promise is awaited to settle or rethrow.
   */
  onSubmitInvalid: (
    context: SubmitInvalidContext<unknown> & {
      value: TValue
      reset: SubmitResetFn<TValue>
    },
  ) => Awaitable<void>
  applyServerSubmission?: (
    response: ServerSubmitResult<unknown, unknown, unknown>,
    submission: SubmissionAttempt,
  ) => void
  /**
   * Applies the submit error to form or group state, or clears prior submit
   * errors for `null`.
   * Called only while the attempt can still apply validation results.
   */
  applySubmitError: (
    error: FormValidationResult<TValue>,
    submission: SubmissionAttempt<FormattedValidationError<TValue>>,
  ) => void
}

interface SubmissionValidation<TValue> {
  hasFailed: boolean
  errors: Array<FormattedValidationError<TValue>>
  validatorOutputs: Array<unknown>
  exception?: { error: unknown }
}

interface SubmissionCallbackOptions<TValue> {
  submission: SubmissionAttempt<FormattedValidationError<TValue>>
  validation: SubmissionValidation<TValue>
  reset: SubmitResetFn<TValue>
}

type SubmissionFailure = Pick<
  SubmitInvalidContext<unknown>,
  'reason' | 'source' | 'error'
>

interface SubmissionOutcome<TError> {
  /** Errors returned to the caller when the attempt completes. */
  errors: Array<TError>
  /** Whether submission succeeded; an empty `errors` array can still mean failure. */
  successful: boolean
}

const callbackTrackers = new WeakMap<
  AbortSignal,
  (sync: (b: unknown) => unknown) => void
>()

const MUTATORS: ReadonlySet<PropertyKey> = new Set(
  'setFieldValue,resetField,pushFieldValue,insertFieldValue,replaceFieldValue,removeFieldValue,swapFieldValues,moveFieldValue,clearFieldValues,filterFieldValues'.split(
    ',',
  ),
)

const isObj = (v: unknown): v is Record<NameSegment, unknown> =>
  v !== null && typeof v === 'object'

function sameContainer(a: unknown, b: unknown): boolean {
  if (!isObj(a) || !isObj(b)) return false
  if (Array.isArray(a) || Array.isArray(b)) {
    if (!Array.isArray(a) || !Array.isArray(b)) return false
    if (a.length !== b.length) return false
  }
  return [...Object.keys(a), ...Object.keys(b)].every(
    (k) => Object.hasOwn(a, k) && Object.hasOwn(b, k) && Object.is(a[k], b[k]),
  )
}

function syncPath(
  base: unknown,
  actual: unknown,
  segs: NameSegments,
  i = 0,
): unknown {
  if (i >= segs.length) return actual
  const seg = segs[i]!
  const child = isObj(actual) ? actual[seg] : undefined
  const next = syncPath(isObj(base) ? base[seg] : undefined, child, segs, i + 1)
  const candidate =
    typeof seg === 'number' && Array.isArray(base) && base.length > 0
      ? (() => {
          const arr = [...base]
          arr[seg] = next
          return arr
        })()
      : setBy(base, [seg], () => next)
  return Object.is(next, child) && sameContainer(actual, candidate)
    ? actual
    : candidate
}

function wrapFormApi<T extends InternalFormApi<any>>(
  form: T,
  signal: AbortSignal,
  getGroupName?: () => string,
): T {
  return new Proxy(form, {
    get(target, prop, receiver) {
      const value: unknown = Reflect.get(target, prop, receiver)
      if (!MUTATORS.has(prop) || typeof value !== 'function') return value
      return (...args: Array<unknown>) => {
        const prevGroupName = getGroupName?.()
        const before = form._atoms.values.get()
        const res: unknown = Reflect.apply(value, target, args)
        const after = form._atoms.values.get()
        const tracker = callbackTrackers.get(signal)
        if (
          typeof args[0] !== 'string' ||
          !tracker ||
          Object.is(before, after)
        ) {
          return res
        }
        const segs = nameToFieldNodeSegments(args[0])
        const groupName = getGroupName?.()
        const prefix = groupName ? nameToFieldNodeSegments(groupName) : []
        if (prefix.some((s, i) => i < segs.length && s !== segs[i])) return res
        if (
          prop !== 'setFieldValue' &&
          prop !== 'resetField' &&
          Object.is(getBy(before, args[0]), getBy(after, args[0]))
        ) {
          return res
        }
        if (
          groupName &&
          prevGroupName &&
          segs.length < prefix.length &&
          Object.is(getBy(before, prevGroupName), getBy(after, groupName))
        ) {
          return res
        }
        tracker((base) => {
          const act = groupName ? getBy(after, groupName) : after
          return syncPath(base, act, segs.slice(prefix.length))
        })
        return res
      }
    },
  })
}

class SubmissionHandler<TValue, TInstance extends AnyValidatorInstance> {
  // The reset helper can outlive the attempt without retaining its fields.
  private resetVersion = 0
  private createReset(version: number): SubmitResetFn<TValue> {
    return (values, options) => {
      if (version !== this.resetVersion) return
      this.adapter.reset(values, {
        keepDefaultValues: options?.keepDefaultValues,
        keepSubmissionAttempts: options?.keepSubmissionAttempts,
        keepSubmission: !options?.discardSubmission,
      })
    }
  }

  private currentSubmission: SubmissionAttempt<
    FormattedValidationError<TValue>
  > | null = null
  private readonly adapter: SubmissionHandlerAdapter<TValue, TInstance>
  private readonly isSubmitting: Atom<boolean>
  private readonly isSubmitted: Atom<boolean>
  private readonly isSubmitSuccessful: Atom<boolean>
  private readonly submissionAttempts: Atom<number>
  readonly atoms: SubmissionStateAtoms

  private readonly finishSubmission: (
    submission: SubmissionAttempt<FormattedValidationError<TValue>>,
    successful: boolean | undefined,
  ) => void

  constructor(
    adapter: SubmissionHandlerAdapter<TValue, TInstance>,
    initialSubmissionAttempts = 0,
    initialSubmitSuccessful?: boolean,
  ) {
    this.adapter = adapter
    this.submissionAttempts = createAtom(initialSubmissionAttempts)
    this.isSubmitted = createAtom(initialSubmitSuccessful !== undefined)
    this.isSubmitSuccessful = createAtom(initialSubmitSuccessful ?? false)
    this.isSubmitting = createAtom(false)

    this.atoms = {
      isSubmitting: this.isSubmitting,
      isSubmitted: this.isSubmitted,
      isSubmitSuccessful: this.isSubmitSuccessful,
      submissionAttempts: this.submissionAttempts,
    }

    this.finishSubmission = (submission, successful) => {
      if (this.currentSubmission !== submission) return
      this.currentSubmission = null
      batch(() => {
        this.isSubmitting.set(false)
        if (successful !== undefined) {
          this.isSubmitted.set(true)
          this.isSubmitSuccessful.set(successful)
        }
      })
    }
  }

  handleSubmit(submitMeta?: unknown) {
    const submission = new SubmissionAttempt<FormattedValidationError<TValue>>(
      this.adapter.capture(submitMeta),
      this.finishSubmission,
    )
    void this.runSubmission(submission).catch((error) => submission.fail(error))
    return submission.promise
  }

  private async runSubmission(
    submission: SubmissionAttempt<FormattedValidationError<TValue>>,
  ): Promise<void> {
    this.resetVersion++
    const version = this.resetVersion

    batch(() => {
      const previous = this.currentSubmission
      this.currentSubmission = submission
      previous?.invalidate()
      this.submissionAttempts.set((attempts) => attempts + 1)
      this.isSubmitting.set(true)
      this.adapter.onStart?.()
    })
    if (!submission.isActive()) return
    const validation = await this.validateSubmission(submission)
    if (!submission.beginCallbacks()) return

    const outcome = await this.runSubmissionCallbacks({
      submission,
      validation,
      reset: this.createReset(version),
    })
    submission.complete(outcome.errors, outcome.successful)
  }

  private async validateSubmission(
    submission: SubmissionAttempt<FormattedValidationError<TValue>>,
  ): Promise<SubmissionValidation<TValue>> {
    const validation: SubmissionValidation<TValue> = {
      hasFailed: false,
      errors: [],
      validatorOutputs: [],
    }

    this.adapter.notifySubmit?.(submission.submitMeta)
    if (!submission.isActive()) return validation

    for (const field of submission.fieldsToNotify) {
      if (!submission.isActive()) return validation
      if (field._isKilled) continue

      field._notifyListener({
        trigger: 'submit',
        submitMeta: submission.submitMeta,
        seenFields: new WeakSet(),
      })
    }

    try {
      const fieldRuns: FieldRuns = []
      const fieldOutcomes = await Promise.allSettled(
        Array.from(submission.fieldsToValidate.keys(), async (field, index) => {
          if (!submission.isActive()) return

          const run = field._runFieldValidation('submit', {
            catchErrors: false,
            onResult: false,
            submission,
          })

          fieldRuns[index] = run
          await run?.pending
        }),
      )

      if (!submission.isActive()) return validation

      batch(() => {
        let fieldIndex = 0
        for (const [field, snapshot] of submission.fieldsToValidate) {
          // Remember, fieldRuns.length === submission.fieldsToValidate.size
          const run = fieldRuns[fieldIndex]
          fieldIndex++

          if (!run) continue

          for (const result of run.collector.getResults()) {
            if (!submission.canApplyValidationResults()) return

            if (isErrorResult(result.value.result)) {
              validation.hasFailed = true
              validation.errors.push(
                ...getValidationErrors(result.value.result),
              )
            }
            // A value changed during the submission, which would've cleared the error.
            if (Object.is(field.value, snapshot.value)) {
              field._processValidationResult(result, 'submit')
            }
          }
        }
      })

      if (!submission.isActive()) return validation
      for (const outcome of fieldOutcomes) {
        if (outcome.status === 'rejected') throw outcome.reason
      }

      const run = this.adapter.runValidation(submission, validation.hasFailed)
      try {
        await run?.pending
      } finally {
        if (submission.isActive() && run) {
          validation.hasFailed ||= run.collector.hasErrors()

          validation.errors = run.collector
            .getErrors<TValue>()
            .concat(validation.errors)
        }
      }

      if (!submission.isActive() || !run) return validation

      if (!validation.hasFailed) {
        validation.validatorOutputs = run.collector.getOutputs(
          run.validatorCount,
        )
      }
      return validation
    } catch (error) {
      validation.exception = { error }
      return validation
    }
  }

  private async runSubmissionCallbacks(
    options: SubmissionCallbackOptions<TValue>,
  ): Promise<SubmissionOutcome<FormattedValidationError<TValue>>> {
    const { validation } = options
    let failure: SubmissionFailure | undefined
    if (validation.exception) {
      failure = {
        reason: 'exception',
        source: 'validators',
        error: validation.exception.error,
      }
    } else if (validation.hasFailed) {
      failure = { reason: 'validation', source: 'validators', error: undefined }
    } else {
      failure = await this.runOnSubmit(options)
    }

    if (failure) {
      await this.runOnSubmitInvalid({
        failure,
        submission: options.submission,
        reset: options.reset,
      })
    }

    return { errors: validation.errors, successful: !failure }
  }

  private async runOnSubmit({
    submission,
    validation,
    reset,
  }: SubmissionCallbackOptions<TValue>): Promise<
    SubmissionFailure | undefined
  > {
    let submitError: FormValidationResult<TValue>
    let tracked = submission.value
    callbackTrackers.set(submission.signal, (sync) => {
      if (submission.canApplyValidationResults())
        tracked = sync(tracked) as TValue
    })
    try {
      const result = await this.adapter.onSubmit({
        value: submission.value,
        meta: submission.submitMeta,
        signal: submission.signal,
        reset,
        validatorOutputs: validation.validatorOutputs,
        ...createSubmitHelpers(submission.value),
      })
      callbackTrackers.delete(submission.signal)

      if (this.adapter.applyServerSubmission && isServerSubmitResult(result)) {
        if (submission.canApplyValidationResults()) {
          this.adapter.applyServerSubmission(result, submission)
        }
        return this.collectServerFailure(result, validation.errors)
      }

      submitError = isSubmitError<TValue>(result)
        ? result[submitErrorSymbol]
        : null
      if (submission.canApplyValidationResults()) {
        const target = Object.is(tracked, submission.value)
          ? submission
          : (Object.create(submission, {
              value: { value: tracked },
            }) as SubmissionAttempt<FormattedValidationError<TValue>>)
        this.adapter.applySubmitError(submitError, target)
      }
    } catch (error) {
      callbackTrackers.delete(submission.signal)
      return { reason: 'exception', source: 'onSubmit', error }
    }

    const errors = getValidationErrors(submitError)
    if (errors.length === 0) return undefined

    validation.errors.push(...errors)
    return { reason: 'validation', source: 'onSubmit', error: undefined }
  }

  private collectServerFailure(
    response: ServerSubmitResult<unknown, unknown, unknown>,
    errors: Array<FormattedValidationError<TValue>>,
  ): SubmissionFailure | undefined {
    if (response.success) return undefined

    const { validationResults } = response['~tanstackForm']
    for (const { result } of validationResults) {
      errors.push(...getParsedValidationErrors<TValue>(result))
    }

    const last = validationResults[validationResults.length - 1]
    return {
      reason: 'validation',
      source: last?.source === 'onSubmit' ? 'onSubmit' : 'validators',
      error: undefined,
    }
  }

  private async runOnSubmitInvalid({
    submission,
    failure,
    reset,
  }: {
    submission: SubmissionAttempt<FormattedValidationError<TValue>>
    failure: SubmissionFailure
    reset: SubmitResetFn<TValue>
  }): Promise<void> {
    let shouldThrow = failure.reason === 'exception'
    await this.adapter.onSubmitInvalid({
      ...failure,
      value: submission.value,
      meta: submission.submitMeta,
      signal: submission.signal,
      reset,
      preventThrow: () => {
        shouldThrow = false
      },
    })

    if (shouldThrow) throw failure.error
  }

  recordServerSubmission(successful: boolean): void {
    this.resetVersion++
    batch(() => {
      this.submissionAttempts.set((attempts) => attempts + 1)
      this.isSubmitted.set(true)
      this.isSubmitSuccessful.set(successful)
    })
  }

  reset({
    keepSubmissionAttempts,
    keepSubmission,
  }: FormResetOptions = {}): void {
    batch(() => {
      if (!keepSubmissionAttempts) {
        this.submissionAttempts.set(0)
      }

      if (!keepSubmission) {
        this.invalidate()
      } else {
        // cancel() only discards attempts that are still validating.
        this.currentSubmission?.cancel()
      }
    })
  }

  /** Detach the attempt and restore the initial outcome, if any, on cleanup. */
  invalidate(isSubmitSuccessful?: boolean): void {
    batch(() => {
      this.resetVersion++
      const submission = this.currentSubmission
      this.currentSubmission = null
      submission?.invalidate()
      if (!this.hasActiveSubmission()) {
        this.isSubmitting.set(false)
        this.isSubmitted.set(isSubmitSuccessful !== undefined)
        this.isSubmitSuccessful.set(isSubmitSuccessful ?? false)
      }
    })
  }

  private hasActiveSubmission(): boolean {
    return this.currentSubmission !== null
  }
}

export function createFormSubmissionHandler<TFormData>(
  form: InternalFormApi<TFormData>,
  initialSubmissionAttempts: number,
  initialSubmitSuccessful: boolean | undefined,
): FormSubmissionHandler<TFormData> {
  return new SubmissionHandler<TFormData, InternalFormValidatorInstance>(
    {
      reset: form.reset,
      capture: (submitMeta) => {
        const values = form._atoms.values.get()
        return {
          values,
          submitMeta: definedOr(submitMeta, form._options.onSubmitMeta),
          value: values,
          node: form._fieldRootNode,
          validators: form._validatorInstances,
        }
      },
      notifySubmit: (submitMeta) =>
        form._notifyFormListener('submit', null, submitMeta),
      runValidation: (submission, hasFailed) =>
        form._runFormValidation('submit', {
          catchErrors: false,
          hasFailedBefore: hasFailed,
          submission,
        }),
      onSubmit: (context) =>
        form._options.onSubmit?.({
          ...context,
          formApi: wrapFormApi(form, context.signal) as never,
        }),
      onSubmitInvalid: (context) =>
        form._options.onSubmitInvalid?.({ ...context, formApi: form }),
      applyServerSubmission: (response, submission) =>
        applyServerSubmission(form, response, submission),
      applySubmitError: (error, submission) =>
        form._applyValidationResult({
          sourceOrIndex: form._onSubmitSource,
          result: error,
          sourceEvent: 'submit',
          submission,
        }),
    },
    initialSubmissionAttempts,
    initialSubmitSuccessful,
  )
}

export function createGroupSubmissionHandler<
  TFormData,
  TGroupName extends DeepKeys<TFormData>,
  TGroupValue extends DeepValue<TFormData, TGroupName>,
  TGroupValidators extends FormGroupValidators<TGroupValue, any>,
  TFormError extends ScopedErrorTypes,
  TSubmitReturn,
>(
  group: InternalFormGroupApi<
    TFormData,
    TGroupName,
    TGroupValue,
    TGroupValidators,
    TFormError,
    TSubmitReturn,
    any
  >,
): FormGroupSubmissionHandler<TGroupValue> {
  return new SubmissionHandler<TGroupValue, InternalGroupValidatorInstance>({
    reset: group.reset,
    capture: (submitMeta) => {
      const values = group.form.state.values
      return {
        values,
        submitMeta: definedOr(submitMeta, group.form._options.onSubmitMeta),
        value: getBy(values, group.name),
        node: group._groupField,
        validators: group._validatorInstances,
      }
    },
    onStart: () =>
      group._groupField._setMeta((meta) =>
        meta.isTouched ? meta : { ...meta, isTouched: true },
      ),
    runValidation: (submission, hasFailed) =>
      group._runGroupValidation('submit', {
        catchErrors: false,
        upstreamInvalid: hasFailed,
        submission,
      }),
    onSubmit: (context) =>
      group._options.onSubmit?.({
        ...context,
        validatorOutputs:
          context.validatorOutputs as ToFormGroupOutputs<TGroupValidators>,
        formApi: wrapFormApi(group.form, context.signal, () => group.name),
        groupApi: group as never,
      }),
    onSubmitInvalid: (context) =>
      group._options.onSubmitInvalid?.({
        ...context,
        formApi: group.form,
        groupApi: group as never,
      }),
    applySubmitError: (error, submission) =>
      group._applyValidationResult({
        source: group._onSubmitSource,
        result: error,
        sourceEvent: 'submit',
        submission,
      }),
  })
}
