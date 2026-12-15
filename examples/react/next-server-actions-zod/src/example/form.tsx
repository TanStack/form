'use client'

import { useActionState } from 'react'
import { useForm } from '@tanstack/react-form'
import { NumberField } from '../components/NumberField'
import { TextField } from '../components/TextField'
import { signUp, signUpAction } from './actions'
import { formOpts } from './form-options'

export const SignUpForm = () => {
  const [serverState, action] = useActionState(signUpAction, undefined)

  const form = useForm({
    ...formOpts,
    serverState,
    onSubmit: ({ value }) => signUp({ value }),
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
      <form.Field name="age">
        {(field) => <NumberField field={field} label="Age" />}
      </form.Field>
      <form.Subscribe selector={(state) => state.isSubmitting}>
        {(isSubmitting) => (
          <button type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Signing up…' : 'Sign up'}
          </button>
        )}
      </form.Subscribe>
      <form.Subscribe selector={(state) => state.isSubmitSuccessful}>
        {(success) => success && <p>Thanks for signing up!</p>}
      </form.Subscribe>
    </form>
  )
}
