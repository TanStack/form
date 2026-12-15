'use client'

import { useActionState } from 'react'
import { useForm } from '@tanstack/react-form'
import { TextField } from '../components/TextField'
import { submitSignup, submitSignupAction } from './actions'
import { signupOptions } from './form-options'

export function SignupForm() {
  const [serverState, action] = useActionState(submitSignupAction, undefined)

  const form = useForm({
    ...signupOptions,
    serverState,
    onSubmit: ({ value }) => submitSignup(value),
  })

  return (
    <form
      action={action}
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
