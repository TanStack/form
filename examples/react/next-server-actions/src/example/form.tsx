'use client'

import { useForm } from '@tanstack/react-form'
import { useFormSubmit } from '@tanstack/react-form-nextjs'
import { NumberField } from '../components/NumberField'
import { TextField } from '../components/TextField'
import * as signup from './actions'
import { formOpts } from './form-options'

export const SignUpForm = () => {
  const submit = useFormSubmit(signup)

  const form = useForm({
    ...formOpts,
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
