import { createStartForm } from '@tanstack/react-form-start'
import { createServerFn } from '@tanstack/react-start'
import { decode } from 'decode-formdata'
import { signupOptions } from './form-options'

const { createStartSubmit } = createStartForm({})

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
  .withRouteHandler({
    decode,
    // Don't send back the password for native submissions.
    getValuesToRestore: ({ username }) => ({ username, password: '' }),
  })

export const submitSignup = createServerFn({ method: 'POST' })
  .validator(signup.validator)
  .handler(signup)
