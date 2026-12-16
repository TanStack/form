import { createServerSubmit } from '@tanstack/form-core'
import type {
  FormOptions,
  ServerSubmitConfig,
  ServerSubmitReturn,
} from '@tanstack/form-core'

type SharedOptions<TValues, TValidators, TMeta> = FormOptions<
  TValues,
  unknown[],
  TValidators,
  unknown,
  unknown,
  TMeta
>

type SubmitResult<
  TValues,
  TValidators,
  TResult extends ServerSubmitReturn<TValues, unknown>,
> = ReturnType<
  ReturnType<typeof createServerSubmit<TValues, [], TValidators, TResult>>
>

type Decode<TValues> = (data: FormData) => TValues | Promise<TValues>

export interface NextActions<
  TValues,
  TValidators,
  TResult extends ServerSubmitReturn<TValues, unknown>,
> {
  submit: (value: TValues) => SubmitResult<TValues, TValidators, TResult>
}

export interface NextActionsWithDecode<
  TValues,
  TValidators,
  TResult extends ServerSubmitReturn<TValues, unknown>,
> extends NextActions<TValues, TValidators, TResult> {
  action: (
    previousState: unknown,
    data: FormData,
  ) => SubmitResult<TValues, TValidators, TResult>
}

export function createNextActions<
  TValues,
  TValidators,
  TResult extends ServerSubmitReturn<TValues, unknown>,
  TMeta = undefined,
>(
  options: SharedOptions<TValues, TValidators, TMeta>,
  config: ServerSubmitConfig<NoInfer<TValues>, TValidators, [], TResult> & {
    decode: Decode<NoInfer<TValues>>
  },
): NextActionsWithDecode<TValues, TValidators, TResult>

export function createNextActions<
  TValues,
  TValidators,
  TResult extends ServerSubmitReturn<TValues, unknown>,
  TMeta = undefined,
>(
  options: SharedOptions<TValues, TValidators, TMeta>,
  config: ServerSubmitConfig<NoInfer<TValues>, TValidators, [], TResult> & {
    decode?: never
    getValuesToRestore?: never
  },
): NextActions<TValues, TValidators, TResult>

export function createNextActions<
  TValues,
  TValidators,
  TResult extends ServerSubmitReturn<TValues, unknown>,
  TMeta = undefined,
>(
  options: SharedOptions<TValues, TValidators, TMeta>,
  config: ServerSubmitConfig<TValues, TValidators, [], TResult> & {
    decode?: Decode<TValues>
  },
) {
  const handler = createServerSubmit(options, config)
  const submit = async (value: TValues) => handler({ value })
  const { decode } = config
  if (!decode) return { submit }

  const action = async (_previousState: unknown, data: FormData) =>
    handler({ value: await decode(data), native: true })

  return { submit, action }
}
