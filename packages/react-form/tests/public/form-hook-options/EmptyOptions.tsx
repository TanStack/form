import React from 'react'
import { createFormHook } from '../../../src'

const { useAppForm, appFormOptions } = createFormHook({})
const profileOptions = appFormOptions({ defaultValues: { name: 'Alice' } })

export function EmptyOptions({
  onSubmit,
}: {
  onSubmit: (value: { name: string }) => void
}) {
  const form = useAppForm({
    ...profileOptions,
    onSubmit: ({ value }) => onSubmit(value),
  })

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        void form.handleSubmit()
      }}
    >
      <form.Field name="name">
        {(field) => (
          <label>
            Name
            <input
              value={field.value}
              onChange={(event) => field.handleChange(event.target.value)}
            />
          </label>
        )}
      </form.Field>
      <button type="submit">Submit</button>
    </form>
  )
}
