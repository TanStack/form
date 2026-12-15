import { createServerSubmitImpl } from './formServerState.lib'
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
import type { FormOptions } from './formOptions.public'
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
      : Omit<TValidators[K], 'skipOnSubmit'> & {
          skipOnSubmit: SkipServerTrigger<TTrigger>
        }
    : undefined
}

type ServerValidatorOutputs<TValidators> = unknown extends TValidators
  ? []
  : TValidators extends ReadonlyArray<unknown>
    ? GetValidatorOutputs<ServerOutputValidators<TValidators>>
    : []

/** Submitted values, server validator outputs, and helpers available to the server callback. */
export interface ServerSubmitContext<
  TValues,
  TValidators,
> extends BaseFormSubmitContext<TValues, ServerValidatorOutputs<TValidators>> {
  createOutput: CreateOutputFn
}

// Allowed callback results after awaiting. Only createOutput supplies data.
type ServerSubmitReturn<TValues, TOutput> =
  | void
  | ValidationOutput<TOutput>
  | OnSubmitError<FormValidationFailure<TValues>>
  | CreatedSubmitErrorMap<TValues>

interface ServerSubmitResultBase {
  /** @internal */
  readonly '~tanstackForm': {
    validationResults: Array<{
      source: number | 'onSubmit'
      result: ParsedValidationResult
    }>
  }
}

export interface ServerSubmitSuccess<TOutput> extends ServerSubmitResultBase {
  success: true
  data: TOutput
}

// submitErrorSymbol is not serializable, so it's only present
// for type inference
export interface ServerSubmitFailure<TError>
  extends ServerSubmitResultBase, OnSubmitError<TError> {
  success: false
}

export type ServerSubmitResult<TOutput, TError> =
  ServerSubmitSuccess<TOutput> | ServerSubmitFailure<TError>

interface ServerStateValues<TValues> {
  values?: TValues
}

/** A native submission result with an optional complete snapshot of editable values. */
export type ServerState<TValues, TOutput, TError> = ServerSubmitResult<
  TOutput,
  TError
> &
  ServerStateValues<TValues>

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

export interface ServerSubmitOptions<TValues> {
  value: TValues
  // prevents stuff like `onSubmit: serverFn` assignment
  formApi?: 'FormApi is not serializable'
  /** Request values for native form restoration. Defaults to false. */
  restore?: boolean
}

type RestoreValuesContext<TValues, TOutput> =
  | { value: TValues; success: true; data: TOutput }
  | { value: TValues; success: false }

type RestoreValuesConfig<TValues, TOutput> =
  | 'always'
  | 'onError'
  | ((context: RestoreValuesContext<TValues, TOutput>) => TValues | undefined)

export interface ServerSubmitConfig<
  TValues,
  TValidators,
  TArgs extends unknown[],
  TResult,
> {
  onSubmit: (
    context: ServerSubmitContext<TValues, TValidators>,
    ...args: TArgs
  ) => TResult | Promise<TResult>
  /**
   * When restoration is requested, return submitted values by default.
   * Use 'onError' to omit them on success, or return a complete safe snapshot
   * from the callback. Returning undefined keeps the form defaults.
   * On success, `data` contains the output of `onSubmit`, or undefined
   * if no output was returned. Write `onSubmit` before `restoreValues` so
   * TypeScript can infer `data`. On failure, only `value` and `success` are available.
   */
  restoreValues?: RestoreValuesConfig<TValues, SubmitOutput<TValues, TResult>>
}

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
 * Creates a submission handler for typed values. Only validators with an enabled server trigger run.
 * The handler forwards additional arguments to the callback after its context.
 * Form validators only validate the submitted values.
 */
export const createServerSubmit = createServerSubmitImpl as CreateServerSubmit
