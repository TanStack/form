'use client'

import { useActionState } from 'react'

/**
 * Connects the `submit` and `action` Server Actions from `createNextActions`
 * to a React form.
 *
 * Spread the result into `useForm` and pass its `action` to the form element.
 * To submit the current form values after hydration, prevent the native
 * submission and call `form.handleSubmit()`.
 *
 * @typeParam TValues - Library-managed. Do not specify explicitly.
 * @typeParam TResult - Library-managed. Do not specify explicitly.
 *
 * @example
 * ```tsx
 * 'use client'
 *
 * import { useForm } from '@tanstack/react-form'
 * import { useFormSubmit } from '@tanstack/react-form-nextjs'
 * import * as actions from './actions'
 * import { options } from './form-options'
 *
 * export function SignupForm() {
 *   const submission = useFormSubmit(actions)
 *   const form = useForm({ ...options, ...submission })
 *
 *   return (
 *     <form
 *       action={submission.action}
 *       onSubmit={(event) => {
 *         event.preventDefault()
 *         void form.handleSubmit().catch(console.error)
 *       }}
 *     >
 *       <Fields form={form} />
 *       <button type="submit">Sign up</button>
 *     </form>
 *   )
 * }
 * ```
 */
export function useFormSubmit<TValues, TResult>({
  submit,
  action: submitAction,
}: {
  /** Submits the current form values when the form calls `onSubmit`. */
  submit: (value: TValues) => Promise<TResult>
  /** Handles native `FormData` submissions through React's `useActionState`. */
  action: (
    previousState: NoInfer<TResult> | undefined,
    data: FormData,
  ) => Promise<NoInfer<TResult>>
}) {
  const [serverState, action] = useActionState<TResult | undefined, FormData>(
    submitAction,
    undefined,
  )

  return {
    /**
     * The latest native action result, initially `undefined`.
     * Calling `form.handleSubmit()` does not update this value.
     */
    serverState,
    /** Pass this to the form element's `action` prop for native submissions. */
    action,
    /** Sends the form values to `submit` and returns its promise to `useForm`. */
    onSubmit: ({ value }: { value: TValues }) => submit(value),
  }
}
