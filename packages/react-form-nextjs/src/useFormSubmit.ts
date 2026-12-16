'use client'

import { useActionState } from 'react'

export function useFormSubmit<TValues, TResult>({
  submit,
  action: submitAction,
}: {
  submit: (value: TValues) => Promise<TResult>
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
    serverState,
    action,
    onSubmit: ({ value }: { value: TValues }) => submit(value),
  }
}
