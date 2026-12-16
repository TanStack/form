import { createServerSubmitImpl } from './formServerState.lib'
import type { ResetFn } from './FormApi.public'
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
  /** Request a reset on the client. Only pass values safe to send to the browser. */
  reset: ResetFn<TValues>
  createOutput: CreateOutputFn
}

// Allowed callback results after awaiting. Only createOutput supplies data.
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
      keepSubmitStatus: boolean
      keepSubmissionAttempts: boolean
    }
    validationResults: Array<{
      source: number | 'onSubmit'
      result: ParsedValidationResult
    }>
  }
}

export interface ServerSubmitSuccess<
  TOutput,
  TValues,
> extends ServerSubmitResultBase<TValues> {
  success: true
  data: TOutput
}

// submitErrorSymbol is not serializable, so it's only present
// for type inference
export interface ServerSubmitFailure<TError, TValues>
  extends ServerSubmitResultBase<TValues>, OnSubmitError<TError> {
  success: false
}

export type ServerSubmitResult<TOutput, TError, TValues> =
  ServerSubmitSuccess<TOutput, TValues> | ServerSubmitFailure<TError, TValues>

declare const serverResultSymbol: unique symbol

interface ServerStateValues<TValues, TResult> {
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

/** A native submission result with an optional complete snapshot of editable values. */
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

export interface ServerSubmitOptions<TValues> {
  value: TValues
  // prevents stuff like `onSubmit: serverFn` assignment
  formApi?: 'FormApi is not serializable'
  /** Set to true for native form submissions that reload the page. Defaults to false. */
  native?: boolean
}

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
   * Select a safe snapshot for native restoration. Defaults to the submitted
   * values. Return undefined to use the application defaults. A requested
   * reset skips this callback and supplies its own values.
   */
  getValuesToRestore?: (value: TValues) => TValues | undefined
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
