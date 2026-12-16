import { useServerFn } from '@tanstack/react-start'

export function useFormSubmit<TValues, TResult>(
  serverFn: (options: { data: { value: TValues } }) => Promise<TResult>,
) {
  const submit = useServerFn(serverFn)
  return ({ value }: { value: TValues }) => submit({ data: { value } })
}
