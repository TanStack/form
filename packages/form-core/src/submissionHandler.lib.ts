import { batch, createAtom } from '@tanstack/store'
import { SubmissionAttempt } from './submissionAttempt.lib'
import { getBy, nameToFieldNodeSegments, setBy } from './utils.lib'
import { createErrorMap } from './validation/results/createErrorMap.lib'
import {
  createSchemaErrorMap,
  createSchemaParsingHelpers,
} from './validation/results/standardSchema.lib'
import {
  getValidationErrors,
  isErrorResult,
} from './validation/results/errors.lib'
import {
  createValidationError,
  isSubmitError,
  submitErrorSymbol,
  withSubmitError,
} from './submissionError.lib'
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
  CreatedSubmitErrorMap,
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
    context: SubmitInvalidContext<unknown> & { value: TValue },
  ) => Awaitable<void>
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
  private currentSubmission: SubmissionAttempt<
    FormattedValidationError<TValue>
  > | null = null
  private readonly adapter: SubmissionHandlerAdapter<TValue, TInstance>
  private readonly isSubmitting: Atom<boolean>
  private readonly isSubmitSuccessful: Atom<boolean>
  private readonly submissionAttempts: Atom<number>
  readonly atoms: SubmissionStateAtoms

  private readonly finishSubmission: (
    submission: SubmissionAttempt<FormattedValidationError<TValue>>,
    successful: boolean,
  ) => void

  constructor(
    adapter: SubmissionHandlerAdapter<TValue, TInstance>,
    initialSubmissionAttempts = 0,
  ) {
    this.adapter = adapter
    this.submissionAttempts = createAtom(initialSubmissionAttempts)
    this.isSubmitSuccessful = createAtom(false)
    this.isSubmitting = createAtom(false)

    this.atoms = {
      isSubmitting: this.isSubmitting,
      isSubmitSuccessful: this.isSubmitSuccessful,
      submissionAttempts: this.submissionAttempts,
    }

    this.finishSubmission = (submission, successful) => {
      if (this.currentSubmission !== submission) return
      this.currentSubmission = null
      batch(() => {
        this.isSubmitting.set(false)
        this.isSubmitSuccessful.set(successful)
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

    const outcome = await this.runSubmissionCallbacks(submission, validation)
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
    submission: SubmissionAttempt<FormattedValidationError<TValue>>,
    validation: SubmissionValidation<TValue>,
  ): Promise<SubmissionOutcome<FormattedValidationError<TValue>>> {
    const finishInvalidSubmission = async (
      failure: Omit<
        SubmitInvalidContext<unknown>,
        'preventThrow' | 'signal' | 'meta'
      >,
    ) => {
      const state = { shouldThrow: failure.reason === 'exception' }

      await this.adapter.onSubmitInvalid({
        ...failure,
        value: submission.value,
        meta: submission.submitMeta,
        signal: submission.signal,
        preventThrow: () => {
          state.shouldThrow = false
        },
      })

      if (state.shouldThrow) throw failure.error

      return { errors: validation.errors, successful: false }
    }

    if (validation.exception) {
      return await finishInvalidSubmission({
        reason: 'exception',
        source: 'validators',
        error: validation.exception.error,
      })
    }
    if (validation.hasFailed) {
      return await finishInvalidSubmission({
        reason: 'validation',
        source: 'validators',
        error: undefined,
      })
    }

    let submitError: FormValidationResult<TValue> = null
    let tracked = submission.value
    callbackTrackers.set(submission.signal, (sync) => {
      if (submission.canApplyValidationResults())
        tracked = sync(tracked) as TValue
    })
    try {
      const maybeError = await this.adapter.onSubmit({
        value: submission.value,
        meta: submission.submitMeta,
        signal: submission.signal,
        validatorOutputs: validation.validatorOutputs,
        createValidationError,
        createErrorMap: withSubmitError(createErrorMap),
        ...createSchemaParsingHelpers<TValue, CreatedSubmitErrorMap<TValue>>(
          submission.value,
          withSubmitError(createSchemaErrorMap),
        ),
      })
      callbackTrackers.delete(submission.signal)

      submitError = isSubmitError<TValue>(maybeError)
        ? maybeError[submitErrorSymbol]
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
      return await finishInvalidSubmission({
        reason: 'exception',
        source: 'onSubmit',
        error,
      })
    }

    if (isErrorResult(submitError)) {
      validation.hasFailed = true
      validation.errors.push(...getValidationErrors(submitError))
    }

    if (validation.hasFailed) {
      return await finishInvalidSubmission({
        reason: 'validation',
        source: 'onSubmit',
        error: undefined,
      })
    }

    return { errors: validation.errors, successful: true }
  }

  /** Detaches the current attempt and clears flags, preserving the attempt count. */
  invalidate(): void {
    batch(() => {
      const submission = this.currentSubmission
      this.currentSubmission = null
      submission?.invalidate()
      if (!this.hasActiveSubmission()) {
        this.isSubmitting.set(false)
        this.isSubmitSuccessful.set(false)
      }
    })
  }

  setSubmissionAttempts(attempts: number): void {
    this.submissionAttempts.set(attempts)
  }

  private hasActiveSubmission(): boolean {
    return this.currentSubmission !== null
  }
}

export function createFormSubmissionHandler<TFormData>(
  form: InternalFormApi<TFormData>,
  initialSubmissionAttempts: number,
): FormSubmissionHandler<TFormData> {
  return new SubmissionHandler<TFormData, InternalFormValidatorInstance>(
    {
      capture: (submitMeta) => {
        const values = form._atoms.values.get()
        return {
          values,
          submitMeta:
            submitMeta === undefined ? form._options.onSubmitMeta : submitMeta,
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
      applySubmitError: (error, submission) =>
        form._applyValidationResult({
          sourceOrIndex: form._onSubmitSource,
          result: error,
          sourceEvent: 'submit',
          submission,
        }),
    },
    initialSubmissionAttempts,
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
    capture: (submitMeta) => {
      const values = group.form.state.values
      return {
        values,
        submitMeta:
          submitMeta === undefined
            ? group.form._options.onSubmitMeta
            : submitMeta,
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
