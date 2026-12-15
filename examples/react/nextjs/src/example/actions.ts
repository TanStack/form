'use server'

import { createServerSubmit } from '@tanstack/react-form'
import { decode } from 'decode-formdata'
import { signupOptions } from './form-options'
import type { SignupValues } from './form-options'

const signup = createServerSubmit(signupOptions, {
  // After a failed native submission, only send the username back for hydration.
  getValuesToRestore: ({ username }) => ({ username, password: '' }),
  onSubmit: ({ value, reset, createValidationError }) => {
    if (value.username.trim().toLowerCase() === 'admin') {
      return createValidationError({
        fields: { username: 'This username is reserved.' },
      })
    }

    // Reset the form, but keep the success message
    reset(undefined, { keepSubmitStatus: true })
  },
})

export async function submitSignup(value: SignupValues) {
  return signup({ value })
}

export async function submitSignupAction(_previous: unknown, data: FormData) {
  return signup({ value: decode(data), restore: true })
}
