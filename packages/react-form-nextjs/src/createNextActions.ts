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

/**
 * Options for submitting form values directly.
 *
 * @typeParam TOptions - Library-managed. Do not specify explicitly.
 * @typeParam TResult - Library-managed. Do not specify explicitly.
 */
interface NextActionsConfig<
  TOptions extends AnyFormOptions,
  TResult extends ServerSubmitReturnFor<TOptions>,
> {
  /**
   * Handles the submitted values after server validation succeeds.
   * The server waits for this callback to finish. Return
   * `createValidationError(...)` to report errors or `createOutput(...)`
   * to include data in the success result.
   */
  onSubmit: ServerSubmitHandler<TOptions, TResult>
  /** Omit this option when submitting only form values. */
  decode?: never
  /** Only native submissions can restore values with this callback. */
  getValuesToRestore?: never
}

/**
 * Options for handling native form submissions.
 *
 * @typeParam TValues - Library-managed. Do not specify explicitly.
 */
interface NativeOptions<TValues> {
  /**
   * Converts native `FormData` to form values. The action waits for decoding
   * to finish before it runs server validators. If decoding throws or rejects,
   * the action rejects with the same error.
   *
   * @example
   * ```ts
   * const { submit, action } = createNextActions(options, {
   *   decode: (data) => ({
   *     username: String(data.get('username') ?? ''),
   *     password: String(data.get('password') ?? ''),
   *   }),
   *   getValuesToRestore: ({ username }) => ({ username, password: '' }),
   *   onSubmit: async ({ value }) => {
   *     await saveAccount(value)
   *   },
   * })
   * ```
   */
  decode: (data: FormData) => TValues | Promise<TValues>
  /**
   * Selects the values to restore after a native submission, even when
   * validation fails. Return a complete set of values or `undefined` to
   * restore none.
   *
   * @remarks
   * **Important:** Only return values that are safe to send to the browser.
   * If `onSubmit` calls `reset`, the action skips this callback. Any values
   * passed to `reset` must also be safe to send.
   *
   * @example
   * ```ts
   * const { submit, action } = createNextActions(options, {
   *   decode: (data) => ({
   *     username: String(data.get('username') ?? ''),
   *     password: String(data.get('password') ?? ''),
   *   }),
   *   getValuesToRestore: ({ username }) => ({ username, password: '' }),
   *   onSubmit: async ({ value }) => {
   *     await saveAccount(value)
   *   },
   * })
   * ```
   */
  getValuesToRestore: (value: TValues) => TValues | undefined
}

/**
 * Options for submitting form values or native `FormData`.
 *
 * @typeParam TOptions - Library-managed. Do not specify explicitly.
 * @typeParam TResult - Library-managed. Do not specify explicitly.
 */
interface NextActionsConfigWithDecode<
  TOptions extends AnyFormOptions,
  TResult extends ServerSubmitReturnFor<TOptions>,
> extends NativeOptions<TOptions['defaultValues']> {
  /**
   * Handles the submitted values after server validation succeeds.
   * The server waits for this callback to finish. Return
   * `createValidationError(...)` to report errors or `createOutput(...)`
   * to include data in the success result.
   */
  onSubmit: ServerSubmitHandler<TOptions, TResult>
}

/**
 * The result of {@link createNextActions} when you omit `decode`.
 *
 * @typeParam TValues - Library-managed. Do not specify explicitly.
 * @typeParam TValidators - Library-managed. Do not specify explicitly.
 * @typeParam TResult - Library-managed. Do not specify explicitly.
 */
export interface NextActions<
  TValues,
  TValidators,
  TResult extends ServerSubmitReturn<TValues, unknown>,
> {
  /**
   * Validates form values on the server and calls `onSubmit` if validation
   * succeeds. This path skips `decode` and `getValuesToRestore`.
   *
   * @example
   * ```ts
   * const form = useForm({
   *   ...options,
   *   onSubmit: ({ value }) => submit(value),
   * })
   * ```
   */
  submit: (value: TValues) => SubmitResult<TValues, TValidators, TResult>
}

/**
 * The server actions returned by {@link createNextActions} for form values
 * and native `FormData`.
 *
 * @typeParam TValues - Library-managed. Do not specify explicitly.
 * @typeParam TValidators - Library-managed. Do not specify explicitly.
 * @typeParam TResult - Library-managed. Do not specify explicitly.
 */
export interface NextActionsWithDecode<
  TValues,
  TValidators,
  TResult extends ServerSubmitReturn<TValues, unknown>,
> extends NextActions<TValues, TValidators, TResult> {
  /**
   * Decodes native `FormData` and runs the same server validation and
   * `onSubmit` callback as `submit`. Pass both actions to `useFormSubmit`.
   *
   * @param previousState - Accepted for React's `useActionState` and ignored.
   */
  action: (
    previousState: unknown,
    data: FormData,
  ) => SubmitResult<TValues, TValidators, TResult>
}

/**
 * Creates Next.js Server Actions for both form values and native `FormData`.
 *
 * Provide both `decode` and `getValuesToRestore` to enable native submissions.
 * Both actions call `onSubmit` only if the form's `'server'` validators pass.
 *
 * @typeParam TOptions - Library-managed. Do not specify explicitly.
 * @typeParam TResult - Library-managed. Do not specify explicitly.
 *
 * @example
 * ```ts
 * 'use server'
 *
 * import { createNextActions } from '@tanstack/react-form-nextjs'
 * import { options } from './form-options'
 *
 * const { submit, action } = createNextActions(options, {
 *   decode: (data) => ({
 *     username: String(data.get('username') ?? ''),
 *     password: String(data.get('password') ?? ''),
 *   }),
 *   getValuesToRestore: ({ username }) => ({ username, password: '' }),
 *   onSubmit: async ({ value }) => {
 *     await saveAccount(value)
 *   },
 * })
 *
 * export { submit, action }
 * ```
 */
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

/**
 * Creates a Next.js Server Action that accepts form values directly.
 *
 * `submit` runs the form's `'server'` validators and calls `onSubmit` only if
 * validation succeeds. To also accept native `FormData`, provide both
 * `decode` and `getValuesToRestore`.
 *
 * @typeParam TOptions - Library-managed. Do not specify explicitly.
 * @typeParam TResult - Library-managed. Do not specify explicitly.
 */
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
