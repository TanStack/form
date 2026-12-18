import { createServerSubmit } from '@tanstack/form-core'
import { createStateCookie } from './stateCookie'
import type { CookieProtection, StateCookieOptions } from './stateCookie'
import type {
  AnyFormOptions,
  ServerSubmitHandler,
  ServerSubmitReturnFor,
} from '@tanstack/form-core'

type Input<TValues> = { value: TValues }

interface NativeOptions<TValues = any> {
  /**
   * Converts a native POST's `FormData` to the form's value shape.
   * If decoding throws or rejects, submission stops before server validation.
   */
  decode: (data: FormData) => TValues | Promise<TValues>
  /**
   * Selects the values to restore after a native submission, even if
   * validation fails. Return a complete set of values that are safe to send
   * to the browser, or `undefined` to use the form's default values.
   *
   * @remarks
   * **Important:** If `onSubmit` calls `reset`, the handler skips this
   * callback. Only pass values to `reset` that are safe to send to the browser.
   *
   * @example
   * ```ts
   * const handler = signup.withRouteHandler({
   *   decode: (data) => ({
   *     username: String(data.get('username') ?? ''),
   *     password: String(data.get('password') ?? ''),
   *   }),
   *   getValuesToRestore: ({ username }) => ({ username, password: '' }),
   * })
   * ```
   */
  getValuesToRestore: (value: TValues) => TValues | undefined
}

interface ServerFnOptions<
  TValues = any,
  TState = any,
> extends NativeOptions<TValues> {
  /** Identifies the cookie for saved results. Use a distinct ID for each form. */
  cookieId: string
  /**
   * Protects this form's saved results with custom `seal` and `open` callbacks.
   *
   * @default Uses `cookie.protection` from {@link createStartForm}. If neither
   * setting is provided, the cookie contains unsigned plaintext.
   */
  cookieProtection?: CookieProtection
  /**
   * Whether to save the result of a native POST in a cookie before
   * calling `onResult`. The destination can read it with `getServerState`.
   *
   * Set this to `false` to skip saving or provide a function to decide
   * for each result. Submissions through `useFormSubmit` never save a cookie.
   *
   * @remarks
   * **Important:** This saves the entire result, including errors and any
   * data returned with `createOutput`. If the cookie name and URL-encoded
   * value together exceed 4,000 characters, the submission rejects with a
   * `RangeError` before `onResult` runs.
   *
   * @default true
   *
   * @example
   * Save only failed submissions so the form can show errors after a redirect.
   * ```ts
   * const handler = signup.withServerFn({
   *   cookieId: 'signup',
   *   decode,
   *   getValuesToRestore: ({ username }) => ({ username, password: '' }),
   *   persist: ({ result }) => !result.success,
   *   onResult: () => {
   *     throw redirect({ to: '/', statusCode: 303 })
   *   },
   * })
   * ```
   */
  persist?: boolean | ((context: ServerResultContext<TState>) => boolean)
  /**
   * Handles the result of a native POST, including validation failures.
   * Return a response or throw a redirect. If `persist` selects this result,
   * the handler waits for the cookie to be saved before calling `onResult`.
   *
   * Submissions through `useFormSubmit` skip this callback.
   */
  onResult: (
    context: ServerResultContext<TState>,
  ) => Response | Promise<Response>
}

interface ServerResultContext<TState> {
  /** The server submission result, including any validation errors. */
  result: TState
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

/**
 * Configures a TanStack Start submission handler for the given form options.
 *
 * @typeParam TOptions - Library-managed. Do not specify explicitly.
 */
export interface StartSubmitBuilder<TOptions extends AnyFormOptions> {
  /**
   * Creates a handler that calls `onSubmit` only after server validation
   * succeeds. The handler waits for `onSubmit` to finish before returning
   * the submission result.
   *
   * Pass any extra arguments after the Start context. The handler forwards
   * them to `onSubmit` after the form submission context.
   *
   * @example
   * ```ts
   * // Use the user ID supplied by authentication middleware.
   * const save = createStartSubmit(options).handler(
   *   async ({ value }, userId: number) => {
   *     await saveProfile(userId, value)
   *   },
   * )
   *
   * // Forward the user ID from Start's context.
   * export const submit = createServerFn({ method: 'POST' })
   *   .middleware([auth])
   *   .validator(save.validator)
   *   .handler((ctx) => save(ctx, ctx.context.userId))
   * ```
   *
   * @typeParam TResult - Library-managed. Do not specify explicitly.
   * @typeParam TArgs - Library-managed. Do not specify explicitly.
   */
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

/**
 * A TanStack Start handler for submissions through `useFormSubmit`.
 * Use `withRouteHandler` or `withServerFn` to also accept native form POSTs.
 *
 * @typeParam TValues - Library-managed. Do not specify explicitly.
 * @typeParam TState - Library-managed. Do not specify explicitly.
 * @typeParam TArgs - Library-managed. Do not specify explicitly.
 */
export interface StartSubmitHandler<TValues, TState, TArgs extends unknown[]> {
  /** Runs server validation and returns the submission result. */
  (ctx: { data: Input<TValues> }, ...args: TArgs): Promise<TState>
  /**
   * Checks that the input has its own `value` property and returns only
   * that property. The handler runs the form validators on its contents.
   *
   * @throws TypeError if the input is not an object with its own `value` property.
   */
  validator: (data: Input<TValues>) => Input<TValues>
  /**
   * Lets a route's POST handler submit `FormData` and receive the result
   * directly without saving a cookie. Pass the result through the route
   * loader to the form's `serverState` option.
   *
   * @example
   * ```ts
   * // Register the handler with Start.
   * const handler = signup.withRouteHandler({
   *   decode: (data) => ({ username: String(data.get('username') ?? '') }),
   *   getValuesToRestore: (value) => value,
   * })
   * const submit = createServerFn({ method: 'POST' })
   *   .validator(handler.validator)
   *   .handler(handler)
   *
   * // Inside the route's POST handler.
   * const serverState = await submit({ data: await request.formData() })
   * return next({ context: { serverState } })
   * ```
   */
  withRouteHandler(
    config: NativeOptions<TValues>,
  ): StartRouteHandler<TValues, TState, TArgs>
  /**
   * Adds support for native POSTs to the Start server function's URL.
   * Use that URL as the form's `action`. For a native POST, `onResult`
   * controls the response. When calling the server function from code,
   * pass `{ data: { value } }` or use `useFormSubmit` to get the result
   * directly. Use `withRouteHandler` to pass `FormData` from code.
   *
   * @remarks
   * **Important:** By default, the handler saves the entire native result
   * in an unsigned plaintext cookie. Configure `cookie.protection` in
   * `createStartForm` to protect it or set `persist: false` to skip saving.
   *
   * @example
   * ```ts
   * // Save the native submission result before redirecting.
   * const handler = signup.withServerFn({
   *   cookieId: 'signup',
   *   decode: (data) => ({ username: String(data.get('username') ?? '') }),
   *   getValuesToRestore: (value) => value,
   *   onResult: () => {
   *     throw redirect({ to: '/', statusCode: 303 })
   *   },
   * })
   *
   * // Use submit.url as the form action and call readState in the loader.
   * export const submit = createServerFn({ method: 'POST' })
   *   .validator(handler.validator)
   *   .handler(handler)
   * export const readState = createServerFn().handler(handler.getServerState)
   * ```
   */
  withServerFn(
    config: ServerFnOptions<TValues, TState>,
  ): StartServerFn<TValues, TState, TArgs>
}

/**
 * A Start handler that returns the submission result for both native POSTs
 * and submissions through `useFormSubmit`.
 *
 * @typeParam TValues - Library-managed. Do not specify explicitly.
 * @typeParam TState - Library-managed. Do not specify explicitly.
 * @typeParam TArgs - Library-managed. Do not specify explicitly.
 */
export interface StartRouteHandler<TValues, TState, TArgs extends unknown[]> {
  /** Decodes `FormData` before validation and accepts structured values directly. */
  (ctx: { data: Input<TValues> | FormData }, ...args: TArgs): Promise<TState>
  // Start checks union serializability before it recognizes FormData.
  /**
   * Accepts `FormData` or an object with its own `value` property.
   * The handler decodes `FormData` and runs server validation for both inputs.
   *
   * @throws TypeError for any other input.
   */
  validator(
    data: Input<TValues> | Record<keyof FormData, unknown>,
  ): Input<TValues> | FormData
  /**
   * Accepts `FormData` or an object with its own `value` property.
   * The handler decodes `FormData` and runs server validation for both inputs.
   *
   * @throws TypeError for any other input.
   */
  validator(data: Input<TValues> | FormData): Input<TValues> | FormData
}

/**
 * A Start handler for forms that post directly to a server function's URL.
 * Only native POSTs use `onResult` and can save the result in a cookie.
 *
 * @typeParam TValues - Library-managed. Do not specify explicitly.
 * @typeParam TState - Library-managed. Do not specify explicitly.
 * @typeParam TArgs - Library-managed. Do not specify explicitly.
 */
export interface StartServerFn<TValues, TState, TArgs extends unknown[]> {
  /** Handles a native POST and returns the response from `onResult`. */
  (ctx: { data: FormData }, ...args: TArgs): Promise<Response>
  /** Returns the submission result directly to the caller. */
  (ctx: { data: Input<TValues> }, ...args: TArgs): Promise<TState>
  /** Passes native form data to the handler for decoding and validation. */
  validator(data: FormData): FormData
  /**
   * Checks that the input has its own `value` property and returns only
   * that property. The handler runs the form validators on its contents.
   *
   * @throws TypeError if the input is neither `FormData` nor an object
   * with its own `value` property.
   */
  validator(data: Input<TValues>): Input<TValues>
  /**
   * Reads the saved submission result and deletes the cookie, even if
   * the result is invalid.
   * Call this through a server function in the destination route's loader
   * and pass the result to the form's `serverState` option.
   *
   * @returns `undefined` if the cookie is missing, expired, invalid, or
   * belongs to a different form or application prefix. This includes
   * cases where `open` throws or rejects.
   */
  getServerState: () => Promise<TState | undefined>
}

/** Defaults shared by forms created with {@link createStartForm}. */
export interface StartFormOptions {
  /**
   * Defaults for native POST results saved by `withServerFn`.
   * By default, cookies contain unsigned plaintext and expire after 60 seconds.
   */
  cookie?: StateCookieOptions
}

/**
 * Creates a `createStartSubmit` function with shared defaults for your forms.
 * Pass `{}` to use the default settings. Each call to `withServerFn` can
 * override the cookie protection.
 *
 * @example
 * ```ts
 * // Share the application's cookie protection across forms.
 * export const { createStartSubmit } = createStartForm({
 *   cookie: {
 *     prefix: 'admin',
 *     maxAgeSeconds: 120,
 *     protection: { seal: sealCookie, open: openCookie },
 *   },
 * })
 *
 * // Give each form its own submission handler.
 * const signup = createStartSubmit(signupOptions).handler(saveSignup)
 * const login = createStartSubmit(loginOptions).handler(signIn)
 * ```
 */
export function createStartForm(defaults: StartFormOptions) {
  return {
    /**
     * Creates a builder for submitting a form through a TanStack Start server
     * function. Use the same form options on the client and server. Only
     * validators with an enabled `'server'` trigger run on the server.
     *
     * Pass the handler and its `validator` to `createServerFn`. Use the resulting
     * server function with `useFormSubmit`.
     *
     * @example
     * ```ts
     * // Create a submission handler with the default settings.
     * const { createStartSubmit } = createStartForm({})
     * const signup = createStartSubmit(options).handler(async ({ value }) => {
     *   await saveUser(value)
     * })
     *
     * // Register the handler and its input validator together.
     * export const submitSignup = createServerFn({ method: 'POST' })
     *   .validator(signup.validator)
     *   .handler(signup)
     * ```
     *
     * @typeParam TOptions - Library-managed. Do not specify explicitly.
     */
    createStartSubmit<TOptions extends AnyFormOptions>(
      options: TOptions,
    ): StartSubmitBuilder<TOptions> {
      return {
        handler: (onSubmit) => createHandler(options, onSubmit, defaults),
      }
    },
  }
}

type NativeContext = { data: Input<unknown> | FormData }

function createHandler(
  options: AnyFormOptions,
  onSubmit: (...args: any[]) => any,
  defaults: StartFormOptions,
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
    createServerFnHandler(withRouteHandler(config), config, defaults)

  return handler
}

function createServerFnHandler(
  route: StartRouteHandler<unknown, unknown, unknown[]>,
  config: ServerFnOptions,
  defaults: StartFormOptions,
) {
  const cookie = createStateCookie(config.cookieId, {
    ...defaults.cookie,
    protection: config.cookieProtection ?? defaults.cookie?.protection,
  })

  async function handler(ctx: NativeContext, ...args: unknown[]) {
    const result = await route(ctx, ...args)
    // Only browser POSTs to the URL receive the native response.
    if (!(ctx.data instanceof FormData)) return result

    const { persist = true } = config
    if (typeof persist === 'function' ? persist({ result }) : persist) {
      await cookie.save(result)
    }
    return config.onResult({ result })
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
