import React from 'react'
import { useForm } from '../../../src'

export function SignIn() {
  const form = useForm({
    defaultValues: { password: '' },
    onSubmit: ({ createErrorMap }) =>
      createErrorMap({ fields: { password: 'Incorrect password' } }),
    onSubmitInvalid: ({ formApi }) => {
      formApi.resetField('password', { keepErrors: true })
    },
  })

  return (
    <>
      <form.Field name="password">
        {(field) => (
          <>
            <input
              aria-label="Password"
              type="password"
              value={field.value}
              onChange={(event) => field.handleChange(event.target.value)}
            />
            <output aria-label="Password error">
              {field.errors[0]?.message}
            </output>
          </>
        )}
      </form.Field>
      <form.Subscribe selector={(state) => state.isValid}>
        {(valid) => <output aria-label="Valid">{String(valid)}</output>}
      </form.Subscribe>
      <button onClick={() => form.handleSubmit()}>Sign in</button>
    </>
  )
}

export function Address({ onReset }: { onReset: () => void }) {
  const form = useForm({ defaultValues: { address: { street: '' } } })
  return (
    <>
      <form.Field
        name="address"
        validators={[{ triggers: ['change'], run: () => 'Unknown address' }]}
        listeners={[{ triggers: ['reset'], run: onReset }]}
      >
        {(field) => (
          <>
            <button onClick={() => field.reset({ keepErrors: true })}>
              Restore address
            </button>
            <button onClick={() => field.reset()}>Clear address</button>
            <output aria-label="Address error">
              {field.errors[0]?.message}
            </output>
            <output aria-label="Dirty">{String(field.meta.isDirty)}</output>
          </>
        )}
      </form.Field>
      <form.Field
        name="address.street"
        validators={[{ triggers: ['change'], run: () => 'Unknown street' }]}
      >
        {(field) => (
          <>
            <input
              aria-label="Street"
              value={field.value}
              onChange={(event) => field.handleChange(event.target.value)}
            />
            <output aria-label="Street error">
              {field.errors[0]?.message}
            </output>
          </>
        )}
      </form.Field>
    </>
  )
}

export function PendingValidation({
  validate,
}: {
  validate: (signal: AbortSignal) => Promise<string>
}) {
  const form = useForm({ defaultValues: { name: '' } })
  return (
    <form.Field
      name="name"
      validators={[
        { triggers: ['change'], run: ({ signal }) => validate(signal) },
      ]}
    >
      {(field) => (
        <>
          <input
            aria-label="Name"
            value={field.value}
            onChange={(event) => field.handleChange(event.target.value)}
          />
          <button onClick={() => field.reset({ keepErrors: true })}>
            Reset
          </button>
          <output aria-label="Validating">
            {String(field.meta.isValidating)}
          </output>
          <output aria-label="Error">{field.errors[0]?.message}</output>
        </>
      )}
    </form.Field>
  )
}
