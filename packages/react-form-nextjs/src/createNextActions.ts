import { createServerSubmit } from '@tanstack/form-core'
import type {
  AnyFormOptions,
  ServerSubmitHandler,
  ServerSubmitReturn,
  ServerSubmitReturnFor,
} from '@tanstack/form-core'

type SubmitResult<
  TValues,
  TValidators,
  TResult extends ServerSubmitReturn<TValues, unknown>,
> = ReturnType<
  ReturnType<typeof createServerSubmit<TValues, [], TValidators, TResult>>
>

interface NextActionsConfig<
  TOptions extends AnyFormOptions,
  TResult extends ServerSubmitReturnFor<TOptions>,
> {
  onSubmit: ServerSubmitHandler<TOptions, TResult>
  decode?: never
  getValuesToRestore?: never
}

interface NativeOptions<TValues> {
  decode: (data: FormData) => TValues | Promise<TValues>
  getValuesToRestore: (value: TValues) => TValues | undefined
}

interface NextActionsConfigWithDecode<
  TOptions extends AnyFormOptions,
  TResult extends ServerSubmitReturnFor<TOptions>,
> extends NativeOptions<TOptions['defaultValues']> {
  onSubmit: ServerSubmitHandler<TOptions, TResult>
}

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
  TOptions extends AnyFormOptions,
  TResult extends ServerSubmitReturnFor<TOptions>,
>(
  options: TOptions,
  config: NextActionsConfigWithDecode<NoInfer<TOptions>, TResult>,
): NextActionsWithDecode<
  TOptions['defaultValues'],
  TOptions['validators'],
  TResult
>

export function createNextActions<
  TOptions extends AnyFormOptions,
  TResult extends ServerSubmitReturnFor<TOptions>,
>(
  options: TOptions,
  config: NextActionsConfig<NoInfer<TOptions>, TResult>,
): NextActions<TOptions['defaultValues'], TOptions['validators'], TResult>

export function createNextActions<
  TOptions extends AnyFormOptions,
  TResult extends ServerSubmitReturnFor<TOptions>,
>(
  options: TOptions,
  config:
    | NextActionsConfig<TOptions, TResult>
    | NextActionsConfigWithDecode<TOptions, TResult>,
) {
  const handler = createServerSubmit(options, {
    onSubmit: config.onSubmit,
    getValuesToRestore: config.getValuesToRestore ?? (() => undefined),
  })
  const submit = async (value: TOptions['defaultValues']) => handler({ value })
  const { decode } = config
  if (!decode) return { submit }

  const action = async (_previousState: unknown, data: FormData) =>
    handler({ value: await decode(data), native: true })

  return { submit, action }
}
