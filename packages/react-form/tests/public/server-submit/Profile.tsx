import React, { useState } from 'react'
import { formOptions, useForm } from '../../../src'
import type { ServerState } from '../../../src'

type Values = { name: string }
export const options = formOptions({
  defaultValues: { name: 'Default' },
  validators: [
    {
      triggers: ['server', 'mount'],
      skipOnSubmit: true,
      run: ({ event, value }) =>
        event === 'server' && value.name === 'Invalid' ? 'Invalid' : undefined,
    },
    {
      triggers: ['server', 'mount'],
      skipOnSubmit: true,
      run: async ({ event, value }) =>
        event === 'mount' && value.name === 'Invalid'
          ? 'Check spelling'
          : undefined,
    },
    {
      triggers: ['server'],
      skipOnSubmit: true,
      run: ({ value }) => (value.name === 'Invalid' ? 'Reserved' : undefined),
    },
    {
      triggers: ['mount'],
      skipOnSubmit: true,
      run: ({ value }) => (value.name === 'Posted' ? 'Mounted' : undefined),
    },
  ],
})
type State = ServerState<Values, unknown, unknown>
export function Profile({
  initial,
  submit,
  invalid,
  completed,
}: {
  initial?: State
  submit: (options: { value: Values }) => Promise<State | { success: false }>
  invalid: (source: string) => void
  completed: (errors: unknown) => void
}) {
  const [refresh, setRefresh] = useState(false)
  const form = useForm({
    ...options,
    defaultValues: refresh ? { name: 'New' } : options.defaultValues,
    serverState: refresh ? undefined : initial,
    onSubmit: ({ value }) => submit({ value }),
    onSubmitInvalid: ({ reason, source }) => invalid(reason + ' ' + source),
  })
  return (
    <>
      <form.Field name="name">
        {(field) => (
          <>
            <label>
              Name
              <input
                value={field.value}
                onChange={(e) => field.handleChange(e.target.value)}
              />
            </label>
            <output aria-label="Field">
              {[
                field.meta.isTouched,
                field.meta.isDirty,
                field.meta.isDefaultValue,
                ...field.errors.map((e) => e.message),
              ].join(' ')}
            </output>
          </>
        )}
      </form.Field>
      <form.Subscribe
        selector={(s) =>
          [
            s.submissionAttempts,
            s.isSubmitSuccessful,
            s.isDirty,
            s.isDefaultValue,
            ...s.errors.map((e) => e.message),
          ].join(' ')
        }
      >
        {(state) => <output aria-label="Form">{state}</output>}
      </form.Subscribe>
      <form.Subscribe selector={(s) => s.isSubmitted}>
        {(submitted) => (
          <output aria-label="Submitted">{String(submitted)}</output>
        )}
      </form.Subscribe>
      <button onClick={() => setRefresh(true)}>Refresh</button>
      <button onClick={() => form.reset(undefined, { keepSubmitStatus: true })}>
        Keep status
      </button>
      <button onClick={() => form.reset()}>Reset</button>
      <button onClick={() => form.handleSubmit().then(completed)}>Save</button>
    </>
  )
}
