import { createStartSubmit } from '@tanstack/react-form-start'
import { redirect } from '@tanstack/react-router'
import { createServerFn } from '@tanstack/react-start'
import { decode } from 'decode-formdata'
import { signupOptions } from './form-options'

const signup = createStartSubmit(signupOptions)
  .handler(({ validatorOutputs, reset, createValidationError }) => {
    const [value] = validatorOutputs
    if (value.username.toLowerCase() === 'admin') {
      return createValidationError({
        fields: { username: 'This username is reserved.' },
      })
    }

    // Reset the form, but keep the success message
    reset(undefined, { keepSubmitStatus: true })
  })
  .withServerFn({
    cookieId: 'signup',
    decode,
    // Don't store the password in the cookie.
    getValuesToRestore: ({ username }) => ({ username, password: '' }),
    onResult: ({ persist }) => {
      persist()
      throw redirect({ to: '/', statusCode: 303 })
    },
  })

export const submitSignup = createServerFn({ method: 'POST' })
  .validator(signup.validator)
  .handler(signup)

export const getSignupState = createServerFn().handler(signup.getServerState)
