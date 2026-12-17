import { useServerFn } from '@tanstack/react-start'

/**
 * Adapts a TanStack Start server function for the form's `onSubmit` option.
 * The callback sends the form values as `{ data: { value } }` and returns
 * the resulting promise. It omits submit metadata.
 *
 * @example
 * ```ts
 * const form = useForm({
 *   ...options,
 *   onSubmit: useFormSubmit(submitSignup),
 * })
 * ```
 *
 * @typeParam TValues - Library-managed. Do not specify explicitly.
 * @typeParam TResult - Library-managed. Do not specify explicitly.
 */
export function useFormSubmit<TValues, TResult>(
  serverFn: (options: { data: { value: TValues } }) => Promise<TResult>,
) {
  const submit = useServerFn(serverFn)
  return ({ value }: { value: TValues }) => submit({ data: { value } })
}
