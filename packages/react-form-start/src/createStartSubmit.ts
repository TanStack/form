import { createServerSubmit } from '@tanstack/form-core'
import { createStateCookie } from './stateCookie'
import type {
  AnyFormOptions,
  ServerSubmitHandler,
  ServerSubmitReturnFor,
} from '@tanstack/form-core'

type Input<TValues> = { value: TValues }

interface NativeOptions<TValues = any> {
  decode: (data: FormData) => TValues | Promise<TValues>
  getValuesToRestore: (value: TValues) => TValues | undefined
}

interface ServerFnOptions<
  TValues = any,
  TState = any,
> extends NativeOptions<TValues> {
  cookieId: string
  /** Share a random secret of at least 32 bytes across servers. Defaults to a process-local key. */
  cookieSecret?: string
  onResult: (context: {
    result: TState
    persist: () => void
  }) => Response | Promise<Response>
}

type SubmitState<
  TOptions extends AnyFormOptions,
  TResult extends ServerSubmitReturnFor<TOptions>,
> = Awaited<
  ReturnType<
    ReturnType<
      typeof createServerSubmit<
        TOptions['defaultValues'],
        [],
        TOptions['validators'],
        TResult
      >
    >
  >
>

export interface StartSubmitBuilder<TOptions extends AnyFormOptions> {
  handler<
    TResult extends ServerSubmitReturnFor<TOptions>,
    TArgs extends unknown[] = [],
  >(
    onSubmit: ServerSubmitHandler<TOptions, TResult, TArgs>,
  ): StartSubmitHandler<
    TOptions['defaultValues'],
    SubmitState<TOptions, TResult>,
    TArgs
  >
}

export interface StartSubmitHandler<TValues, TState, TArgs extends unknown[]> {
  (ctx: { data: Input<TValues> }, ...args: TArgs): Promise<TState>
  validator: (data: Input<TValues>) => Input<TValues>
  withRouteHandler(
    config: NativeOptions<TValues>,
  ): StartRouteHandler<TValues, TState, TArgs>
  withServerFn(
    config: ServerFnOptions<TValues, TState>,
  ): StartServerFn<TValues, TState, TArgs>
}

export interface StartRouteHandler<TValues, TState, TArgs extends unknown[]> {
  (ctx: { data: Input<TValues> | FormData }, ...args: TArgs): Promise<TState>
  // Start checks union serializability before it recognizes FormData.
  validator(
    data: Input<TValues> | Record<keyof FormData, unknown>,
  ): Input<TValues> | FormData
  validator(data: Input<TValues> | FormData): Input<TValues> | FormData
}

export interface StartServerFn<TValues, TState, TArgs extends unknown[]> {
  (ctx: { data: FormData }, ...args: TArgs): Promise<Response>
  (ctx: { data: Input<TValues> }, ...args: TArgs): Promise<TState>
  validator(data: FormData): FormData
  validator(data: Input<TValues>): Input<TValues>
  getServerState: () => Promise<TState | undefined>
}

export function createStartSubmit<TOptions extends AnyFormOptions>(
  options: TOptions,
): StartSubmitBuilder<TOptions> {
  return {
    handler: (onSubmit) => createHandler(options, onSubmit),
  }
}

type NativeContext = { data: Input<unknown> | FormData }

function createHandler(
  options: AnyFormOptions,
  onSubmit: (...args: any[]) => any,
): StartSubmitHandler<any, any, unknown[]> {
  function createSubmit(
    getValuesToRestore?: NativeOptions['getValuesToRestore'],
  ) {
    return createServerSubmit(options, {
      onSubmit,
      getValuesToRestore: getValuesToRestore ?? (() => undefined),
    })
  }

  const submit = createSubmit()

  function handler({ data }: { data: Input<unknown> }, ...args: unknown[]) {
    return submit({ value: data.value }, ...args)
  }

  function withRouteHandler(config: NativeOptions) {
    const submitNative = createSubmit(config.getValuesToRestore)

    async function route({ data }: NativeContext, ...args: unknown[]) {
      if (!(data instanceof FormData))
        return submitNative({ value: data.value }, ...args)
      return submitNative(
        { value: await config.decode(data), native: true },
        ...args,
      )
    }

    route.validator = validateNativeInput
    return route
  }

  handler.validator = validateInput
  handler.withRouteHandler = withRouteHandler
  handler.withServerFn = (config: ServerFnOptions) =>
    createServerFnHandler(withRouteHandler(config), config)

  return handler
}

function createServerFnHandler(
  route: StartRouteHandler<unknown, unknown, unknown[]>,
  config: ServerFnOptions,
) {
  const cookie = createStateCookie(config.cookieId, config.cookieSecret)

  async function handler(ctx: NativeContext, ...args: unknown[]) {
    const result = await route(ctx, ...args)
    // Only browser POSTs to the URL receive the native response.
    if (!(ctx.data instanceof FormData)) return result

    const storage = { requested: false }
    try {
      return await config.onResult({
        result,
        persist: () => {
          storage.requested = true
        },
      })
    } finally {
      if (storage.requested) await cookie.save(result)
    }
  }

  handler.validator = validateNativeInput
  handler.getServerState = cookie.read
  return handler as StartServerFn<any, any, unknown[]>
}

function validateInput(data: unknown): Input<any> {
  if (
    typeof data !== 'object' ||
    data === null ||
    !('value' in data) ||
    !Object.hasOwn(data, 'value')
  )
    throw new TypeError('Expected form values')
  return { value: data.value }
}

function validateNativeInput(data: unknown) {
  return data instanceof FormData ? data : validateInput(data)
}
