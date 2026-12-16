'use server'

import { createNextActions } from '@tanstack/react-form-nextjs'
import { decode } from 'decode-formdata'
import { signupOptions } from './form-options'
import type { SignupValues } from './form-options'

function isReservedUsername(value: SignupValues) {
  return value.username.toLowerCase() === 'admin'
}

const { submit: submitSignup, action: submitSignupAction } = createNextActions(
  signupOptions,
  {
    decode: (data) => {
      const { username, password } = decode<SignupValues>(data)
      return { username, password }
    },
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
  },
)

export { submitSignup, submitSignupAction }
