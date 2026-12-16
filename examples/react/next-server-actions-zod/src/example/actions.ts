'use server'

import { createNextActions } from '@tanstack/react-form-nextjs'
import { decode } from 'decode-formdata'
import { formOpts } from './form-options'
import type { FormValues } from './form-options'

function isReservedUsername(value: FormValues) {
  return value.username.toLowerCase() === 'admin'
}

const { submit: signUp, action: signUpAction } = createNextActions(formOpts, {
  decode: (data) => {
    const { username, age } = decode<FormValues>(data, { numbers: ['age'] })
    return { username, age }
  },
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

export { signUp, signUpAction }
