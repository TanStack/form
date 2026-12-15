'use client'

import { useActionState } from 'react'
import { useForm } from '@tanstack/react-form'
import { TextField } from '../components/TextField'
import { submitProfile, submitProfileAction } from './actions'
import { profileOptions } from './form-options'
import type { ProfileValues } from './form-options'

export function ProfileForm({
  defaultValues,
}: {
  defaultValues: ProfileValues
}) {
  const [serverState, action] = useActionState(submitProfileAction, undefined)

  const form = useForm({
    ...profileOptions,
    defaultValues,
    serverState,
    onSubmit: ({ value }) => submitProfile(value),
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
      <form.Subscribe selector={(state) => state.isSubmitting}>
        {(isSubmitting) => (
          <button type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Saving…' : 'Save'}
          </button>
        )}
      </form.Subscribe>
      <form.Subscribe selector={(state) => state.isSubmitSuccessful}>
        {(success) => success && <p>Profile saved.</p>}
      </form.Subscribe>
    </form>
  )
}
