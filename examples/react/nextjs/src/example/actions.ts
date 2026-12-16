'use server'

import { createServerSubmit } from '@tanstack/react-form'
import { decode } from 'decode-formdata'
import { signupOptions } from './form-options'
import type { SignupValues } from './form-options'

function isReservedUsername(value: SignupValues) {
  return value.username.toLowerCase() === 'admin'
}

const signup = createServerSubmit(signupOptions, {
  // Don't send back the password for native submissions.
  getValuesToRestore: ({ username }) => ({ username, password: '' }),
  onSubmit: ({ validatorOutputs, reset, createValidationError }) => {
    const [value] = validatorOutputs
    if (isReservedUsername(value)) {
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
  const { username, password } = decode<SignupValues>(data)
  return signup({ value: { username, password }, native: true })
}
