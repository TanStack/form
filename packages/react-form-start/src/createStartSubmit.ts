import { createServerSubmit } from '@tanstack/form-core'
import { createStateCookie } from './stateCookie'
import type {
  FormOptions,
  ServerSubmitConfig,
  ServerSubmitReturn,
} from '@tanstack/form-core'

type Input<TValues> = { value: TValues }

interface NativeOptions<TValues> {
  decode: (data: FormData) => TValues | Promise<TValues>
  getValuesToRestore: (value: TValues) => TValues | undefined
}

interface ServerFnOptions<TValues, TState> extends NativeOptions<TValues> {
  cookieId: string
  /** Share a random secret of at least 32 bytes across servers. Defaults to a process-local key. */
  cookieSecret?: string
  onResult: (context: {
    result: TState
    persist: () => void
  }) => Response | Promise<Response>
}

export function createStartSubmit<TValues, TValidators, TMeta = undefined>(
  options: FormOptions<
    TValues,
    unknown[],
    TValidators,
    unknown,
    unknown,
    TMeta
  >,
) {
  return {
    handler<
      TResult extends ServerSubmitReturn<TValues, unknown>,
      TArgs extends unknown[] = [],
    >(
      onSubmit: ServerSubmitConfig<
        TValues,
        TValidators,
        TArgs,
        TResult
      >['onSubmit'],
    ) {
      function createSubmit(
        getValuesToRestore?: NativeOptions<TValues>['getValuesToRestore'],
      ) {
        return createServerSubmit(options, {
          onSubmit,
          getValuesToRestore: getValuesToRestore ?? (() => undefined),
        })
      }
      const submit = createSubmit()
      type State = Awaited<ReturnType<typeof submit>>
      type Data = Input<TValues> | FormData

      function hydrated(data: Input<TValues>): Input<TValues>
      function hydrated(data: unknown) {
        if (
          typeof data !== 'object' ||
          data === null ||
          !('value' in data) ||
          !Object.hasOwn(data, 'value')
        )
          throw new TypeError('Expected form values')
        return { value: data.value }
      }

      function nativeHandler(config: NativeOptions<TValues>) {
        const submitNative = createSubmit(config.getValuesToRestore)
        return async ({ data }: { data: Data }, ...args: TArgs) => {
          if (!(data instanceof FormData))
            return submitNative({ value: data.value }, ...args)
          return submitNative(
            { value: await config.decode(data), native: true },
            ...args,
          )
        }
      }

      // Start checks the serializability of a union before it recognizes FormData.
      // Accept untrusted input at runtime and expose the typed union to the fetcher.
      function validator(
        data: Input<TValues> | Record<keyof FormData, unknown>,
      ): Data
      function validator(data: Data): Data
      function validator(
        data: Input<TValues> | Record<keyof FormData, unknown>,
      ) {
        if (data instanceof FormData) return data
        if (!('value' in data)) throw new TypeError('Expected form values')
        return hydrated(data)
      }

      return Object.assign(
        ({ data }: { data: Input<TValues> }, ...args: TArgs) =>
          submit({ value: data.value }, ...args),
        {
          validator: hydrated,
          withRouteHandler(config: NativeOptions<TValues>) {
            return Object.assign(nativeHandler(config), { validator })
          },
          withServerFn(config: ServerFnOptions<TValues, State>) {
            const run = nativeHandler(config)
            const cookie = createStateCookie<State>(
              config.cookieId,
              config.cookieSecret,
            )
            // Only browser POSTs to the URL receive the native response.
            function handler(
              ctx: { data: FormData },
              ...args: TArgs
            ): Promise<Response>
            function handler(
              ctx: { data: Input<TValues> },
              ...args: TArgs
            ): Promise<State>
            async function handler(ctx: { data: Data }, ...args: TArgs) {
              const result = await run(ctx, ...args)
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
            function validateServerFn(data: FormData): FormData
            function validateServerFn(data: Input<TValues>): Input<TValues>
            function validateServerFn(data: Data) {
              return validator(data)
            }
            return Object.assign(handler, {
              validator: validateServerFn,
              getServerState: cookie.read,
            })
          },
        },
      )
    },
  }
}
