'use server'

import { createServerSubmit } from '@tanstack/react-form'
import { decode } from 'decode-formdata'
import { formOpts } from './form-options'

export const signUp = createServerSubmit(formOpts, {
  onSubmit: ({ validatorOutputs, createErrorMap }) => {
    const [value] = validatorOutputs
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
  return signUp({
    value: decode(data, { numbers: ['age'] }),
    restore: true,
  })
}
