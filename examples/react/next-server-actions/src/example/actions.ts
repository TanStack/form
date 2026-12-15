'use server'

import { createServerSubmit } from '@tanstack/react-form'
import { decode } from 'decode-formdata'
import { formOpts } from './form-options'
import type { FormValues } from './form-options'

export const signUp = createServerSubmit(formOpts, {
  onSubmit: ({ value, createErrorMap }) => {
    if (value.username === 'admin') {
      const errors = createErrorMap()
      errors.addFieldError('username', 'Server: This username is taken')
      return errors
    }

    // Save the validated username and age here.
  },
})

// For no-JS submissions:
export async function signUpAction(_previous: unknown, data: FormData) {
  const value = decode<FormValues>(data, {
    numbers: ['age'],
  })

  if (typeof value.username !== 'string' || !Number.isInteger(value.age)) return

  return signUp({ value, restore: true })
}
