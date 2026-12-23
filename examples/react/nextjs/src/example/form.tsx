'use client'

import { useForm } from '@tanstack/react-form'
import { useFormSubmit } from '@tanstack/react-form-nextjs'
import { TextField } from '../components/TextField'
import * as signup from './actions'
import { signupOptions } from './form-options'

export function SignupForm() {
  const submit = useFormSubmit(signup)

  const form = useForm({
    ...signupOptions,
    ...submit,
  })

  return (
    <form
      action={submit.action}
      onSubmit={(event) => {
        event.preventDefault()
        void form.handleSubmit().catch(console.error)
      }}
    >
      <form.Field name="username">
        {(field) => (
          <TextField field={field} label="Username" autoComplete="username" />
        )}
      </form.Field>
      <form.Field name="password">
        {(field) => (
          <TextField
            field={field}
            label="Password"
            type="password"
            autoComplete="new-password"
          />
        )}
      </form.Field>
      <form.Subscribe selector={(state) => state.isSubmitting}>
        {(isSubmitting) => (
          <button type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Submitting…' : 'Sign up'}
          </button>
        )}
      </form.Subscribe>
      <form.Subscribe selector={(state) => state.isSubmitSuccessful}>
        {(success) => success && <p>Sign-up form accepted.</p>}
      </form.Subscribe>
    </form>
  )
}
