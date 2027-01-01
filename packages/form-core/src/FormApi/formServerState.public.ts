import { createServerSubmitImpl } from './formServerState.lib'
import type { Merge } from '../types.lib'
import type { SubmitResetFn } from './FormApi.public'
import type { ParsedValidationResult } from '../validation/results/errors.lib'
import type {
  CreateOutputFn,
  FormValidationFailure,
  ValidationOutput,
} from '../validation/results/results.public'
import type {
  BaseFormSubmitContext,
  CreatedSubmitErrorMap,
  GetValidatorOutputs,
  OnSubmitError,
} from './formSubmit.public'
import type { AnyFormOptions, FormOptions } from './formOptions.public'
import type { ServerSideEvents } from '../pipeline/events.public'

type SkipServerTrigger<TTrigger> = TTrigger extends ServerSideEvents
  ? false
  : TTrigger extends { trigger: ServerSideEvents; when: infer TWhen }
    ? TWhen extends true
      ? false
      : true
    : never

type ServerOutputValidators<TValidators extends ReadonlyArray<unknown>> = {
  [K in keyof TValidators]: TValidators[K] extends {
    triggers?: ReadonlyArray<infer TTrigger>
  }
    ? [SkipServerTrigger<TTrigger>] extends [never]
      ? undefined
      : Merge<
          TValidators[K],
          {
            skipOnSubmit: SkipServerTrigger<TTrigger>
          }
        >
    : undefined
}

type ServerValidatorOutputs<TValidators> = unknown extends TValidators
  ? []
  : TValidators extends ReadonlyArray<unknown>
    ? GetValidatorOutputs<ServerOutputValidators<TValidators>>
    : []

/**
 * The submitted values, validator outputs, and helpers that `onSubmit`
 * receives after server validation succeeds.
 *
 * @typeParam TValues - Library-managed. Do not specify explicitly.
 * @typeParam TValidators - Library-managed. Do not specify explicitly.
 */
export interface ServerSubmitContext<
  TValues,
  TValidators,
> extends BaseFormSubmitContext<TValues, ServerValidatorOutputs<TValidators>> {
  /**
   * Requests a reset when the form applies the server result.
   *
   * Call `reset()` to restore the current defaults. Pass a complete set of
   * values to replace both the current values and the defaults. To change
   * only the current values, set `keepDefaultValues: true`.
   *
   * By default, the form keeps the submission outcome and clears the attempt
   * count. Set `keepSubmissionAttempts: true` to keep the count. Set
   * `discardSubmission: true` to clear the outcome and ignore further calls
   * to `reset` for this submission.
   *
   * @remarks
   * **Important:** The server skips `getValuesToRestore` when you call
   * `reset`. Pass only values that are safe to send to the browser.
   *
   * @example
   * ```ts
   * const options = formOptions({
   *   defaultValues: { displayName: '', bio: '' },
   * })
   *
   * const submit = createServerSubmit(options, {
   *   onSubmit: async ({ value, reset }) => {
   *     const profile = await saveProfile(value)
   *     // Use the saved profile as the form's new defaults.
   *     reset(profile)
   *   },
   * })
   * ```
   */
  reset: SubmitResetFn<TValues>
  /**
   * Wraps the data to include in a successful server submission.
   *
   * Return `createOutput(data)` from `onSubmit`. The caller can then read
   * `result.data` after checking `result.success`.
   *
   * @remarks
   * **Important:** If you send the submission result to the browser, make
   * sure the data is safe to expose.
   *
   * @example
   * ```ts
   * createServerSubmit(options, {
   *   onSubmit: async ({ value, createOutput }) => {
   *     const account = await saveAccount(value)
   *     return createOutput({ id: account.id })
   *   },
   * })
   * ```
   */
  createOutput: CreateOutputFn
}

/**
 * The allowed return values of a server `onSubmit` callback after awaiting it.
 * Only `createOutput` supplies data on success.
 */
export type ServerSubmitReturn<TValues, TOutput> =
  | void
  | ValidationOutput<TOutput>
  | OnSubmitError<FormValidationFailure<TValues>>
  | CreatedSubmitErrorMap<TValues>

interface ServerSubmitResultBase<TValues> {
  /** @internal */
  readonly '~tanstackForm': {
    id: string
    reset?: {
      defaultValues?: TValues
      values?: TValues
      keepSubmission: boolean
      keepSubmissionAttempts: boolean
    }
    validationResults: Array<{
      source: number | 'onSubmit'
      result: ParsedValidationResult
    }>
  }
}

/**
 * The result of a successful server submission.
 *
 * @typeParam TOutput - Library-managed. Do not specify explicitly.
 * @typeParam TValues - Library-managed. Do not specify explicitly.
 */
export interface ServerSubmitSuccess<
  TOutput,
  TValues,
> extends ServerSubmitResultBase<TValues> {
  success: true
  /** The value passed to `createOutput` in `onSubmit`, or `undefined` if omitted. */
  data: TOutput
}

// submitErrorSymbol is not serializable, so it's only present
// for type inference
/**
 * The result when server validation fails or `onSubmit` returns errors.
 *
 * @typeParam TError - Library-managed. Do not specify explicitly.
 * @typeParam TValues - Library-managed. Do not specify explicitly.
 */
export interface ServerSubmitFailure<TError, TValues>
  extends ServerSubmitResultBase<TValues>, OnSubmitError<TError> {
  success: false
}

/**
 * The result of a server submission. Check `success` before reading `data`.
 */
export type ServerSubmitResult<TOutput, TError, TValues> =
  ServerSubmitSuccess<TOutput, TValues> | ServerSubmitFailure<TError, TValues>

declare const serverResultSymbol: unique symbol

interface ServerStateValues<TValues, TResult> {
  /** The complete set of editable values to restore when the form is created. */
  values?: TValues
  // onSubmit and serverState might clash, we need a ref.
  // nothing that serializes, though.
  readonly [serverResultSymbol]?: TResult
}

/** @internal */
export type ServerStateInput<TValues, TSubmitReturn> = ServerSubmitResult<
  unknown,
  unknown,
  TValues
> &
  ServerStateValues<TValues, TSubmitReturn>

/**
 * A server submission result you can pass to the form's `serverState` option.
 * Only the initial result restores `values` after a native submission.
 * A later result can still reset the form.
 */
export type ServerState<TValues, TOutput, TError> = ServerSubmitResult<
  TOutput,
  TError,
  TValues
> &
  ServerStateValues<TValues, ServerState<TValues, TOutput, TError>>

type SubmitErrorPayload<TResult> =
  TResult extends OnSubmitError<infer TError> ? TError : never

// An empty map succeeds without data. TypeScript cannot tell whether the
// callback populated the map, so include undefined even when the callback
// only returns a map after calling addFieldError.
type SubmitOutput<TValues, TResult> =
  TResult extends ValidationOutput<infer TOutput>
    ? TOutput
    : TResult extends void | CreatedSubmitErrorMap<TValues>
      ? undefined
      : never

/**
 * Options for a single call to the handler returned by {@link createServerSubmit}.
 *
 * @typeParam TValues - Library-managed. Do not specify explicitly.
 */
export interface ServerSubmitOptions<TValues> {
  /** The form values to validate and submit. */
  value: TValues
  // prevents stuff like `onSubmit: serverFn` assignment
  /** Omit this property. The form API cannot be sent to the server. */
  formApi?: 'FormApi is not serializable'
  /**
   * Whether this is a native form submission that reloads the page.
   *
   * @remarks
   * **Important:** With `native: true`, the result includes all submitted
   * values by default. Use `getValuesToRestore` to exclude sensitive values.
   *
   * @default false
   */
  native?: boolean
}

/**
 * Callbacks for handling a server submission and restoring form values.
 *
 * @typeParam TValues - Library-managed. Do not specify explicitly.
 * @typeParam TValidators - Library-managed. Do not specify explicitly.
 * @typeParam TArgs - Library-managed. Do not specify explicitly.
 * @typeParam TResult - Library-managed. Do not specify explicitly.
 */
export interface ServerSubmitConfig<
  TValues,
  TValidators,
  TArgs extends unknown[],
  TResult,
> {
  /**
   * Handles the submitted values after server validation succeeds.
   * The handler passes any extra arguments after the context and waits
   * for this callback to finish before returning the result.
   */
  onSubmit: (
    context: ServerSubmitContext<TValues, TValidators>,
    ...args: TArgs
  ) => TResult | Promise<TResult>
  /**
   * Selects the values to restore after a native submission, even if
   * validation fails. Return a complete set of values that are safe to send
   * to the browser, or `undefined` to use the form's default values.
   *
   * If `onSubmit` calls `reset`, the handler skips this callback and uses
   * the reset values instead.
   *
   * @default Returns the submitted values unchanged.
   */
  getValuesToRestore?: (value: TValues) => TValues | undefined
}

/**
 * Use this type to constrain the result of a server integration's `onSubmit`
 * callback. Use the same `TOptions` as in {@link ServerSubmitHandler}.
 */
export type ServerSubmitReturnFor<TOptions extends AnyFormOptions> =
  ServerSubmitReturn<TOptions['defaultValues'], unknown>

/**
 * A type helper for the `onSubmit` callback in a custom server integration.
 *
 * @typeParam TOptions - The options inferred by `formOptions`.
 * @typeParam TResult - Infer this from the callback to preserve the types of
 * success data and validation errors.
 * @typeParam TArgs - The arguments the integration passes after the context.
 */
export type ServerSubmitHandler<
  TOptions extends AnyFormOptions,
  TResult extends ServerSubmitReturnFor<TOptions>,
  TArgs extends unknown[] = [],
> = ServerSubmitConfig<
  TOptions['defaultValues'],
  // Infer the tuple through formOptions' NoInfer so each output keeps its position.
  TOptions extends { validators?: readonly [...infer TValidators] }
    ? TValidators
    : [],
  TArgs,
  TResult
>['onSubmit']

type CreateServerSubmit = <
  TValues,
  const TConfig extends unknown[],
  TValidators,
  TResult extends ServerSubmitReturn<TValues, unknown>,
  TSubmitReturn = unknown,
  TMeta = undefined,
  TArgs extends unknown[] = [],
>(
  options: FormOptions<
    TValues,
    TConfig,
    TValidators,
    TSubmitReturn,
    unknown,
    TMeta
  >,
  config: ServerSubmitConfig<TValues, TValidators, TArgs, TResult>,
) => (
  options: ServerSubmitOptions<TValues>,
  ...args: TArgs
) => Promise<
  ServerState<
    TValues,
    SubmitOutput<TValues, TResult>,
    SubmitErrorPayload<TResult>
  >
>

/**
 * Creates a handler that validates and submits typed form values on the server.
 *
 * Only form validators with an enabled `server` trigger run. They validate
 * the submitted values only. If validation succeeds, the handler calls
 * `onSubmit` with the submission context followed by any extra arguments.
 *
 * @returns An async handler that returns the submission result, including
 * any values to restore after a native submission.
 */
export const createServerSubmit = createServerSubmitImpl as CreateServerSubmit
