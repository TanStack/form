'use client'

import { useForm } from '@tanstack/react-form'
import { useFormSubmit } from '@tanstack/react-form-nextjs'
import * as actions from './actions'
import { options } from './form-options'

export function SignupForm() {
  const submit = useFormSubmit(actions)
  const form = useForm({ ...options, ...submit })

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
          <label>
            Username
            <input
              name={field.name}
              value={field.value}
              onChange={(event) => field.handleChange(event.target.value)}
              onBlur={field.handleBlur}
            />
            {field.errors.map((error) => (
              <span role="alert" key={error.message}>
                {error.message}
              </span>
            ))}
          </label>
        )}
      </form.Field>
      <button type="submit">Sign up</button>
      <form.Subscribe selector={(state) => state.isSubmitSuccessful}>
        {(success) => success && <p>Signed up</p>}
      </form.Subscribe>
    </form>
  )
}
