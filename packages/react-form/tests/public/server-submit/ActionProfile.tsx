import React from 'react'
import { formOptions, useForm } from '../../../src'
import type { ServerState } from '../../../src'

export const actionOptions = formOptions({
  defaultValues: { name: 'Default' },
  validators: [
    {
      triggers: ['server', 'change'],
      run: ({ event, value }) => {
        if (event === 'server')
          return value.name === 'Invalid' ? 'Invalid' : null
        return new Promise<string>(() => {})
      },
    },
    { triggers: ['change'], run: () => 'Client' },
  ],
})

export function ActionProfile({
  serverState,
  defaults = 'Default',
  onEvent,
}: {
  serverState?: ServerState<{ name: string }, unknown, unknown> | null
  defaults?: string
  onEvent: (event: string) => void
}) {
  const form = useForm({
    ...actionOptions,
    defaultValues: { name: defaults },
    serverState,
    listeners: [
      { triggers: ['submit', 'reset'], run: ({ event }) => onEvent(event) },
    ],
    onSubmitInvalid: () => onEvent('invalid'),
  })
  return (
    <>
      <form.Field
        name="name"
        listeners={[
          {
            triggers: ['submit', 'reset'],
            run: ({ event }) => onEvent('field ' + event),
          },
        ]}
        validators={[
          {
            run: () => {
              onEvent('validation')
              return null
            },
          },
        ]}
      >
        {(field) => (
          <label>
            Name
            <input
              value={field.value}
              onChange={(e) => field.handleChange(e.target.value)}
            />
          </label>
        )}
      </form.Field>
      <form.Subscribe
        selector={(s) =>
          [
            s.submissionAttempts,
            s.isSubmitted,
            s.isSubmitSuccessful,
            s.isSubmitting,
            s.isDirty,
            s.isValidating,
            ...s.errors.map((e) => e.message),
          ].join(' ')
        }
      >
        {(status) => <output>{status}</output>}
      </form.Subscribe>
      <button onClick={() => form.reset()}>Reset</button>
    </>
  )
}
