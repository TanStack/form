'use server'

import { createServerSubmit } from '@tanstack/react-form'
import { decode } from 'decode-formdata'
import { formOpts } from './form-options'
import type { FormValues } from './form-options'

function isReservedUsername(value: FormValues) {
  return value.username.toLowerCase() === 'admin'
}

export const signUp = createServerSubmit(formOpts, {
  onSubmit: ({ validatorOutputs, createErrorMap }) => {
    const [value] = validatorOutputs
    if (isReservedUsername(value)) {
      const errors = createErrorMap()
      errors.addFieldError('username', 'Server: This username is taken')
      return errors
    }

    // Save the validated username and age here.
  },
})

// For native submissions
export async function signUpAction(_previous: unknown, data: FormData) {
  const { username, age } = decode<FormValues>(data, { numbers: ['age'] })

  return signUp({ value: { username, age }, native: true })
}
