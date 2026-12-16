import { createServerSubmit } from '@tanstack/react-form'
import { createServerFn } from '@tanstack/react-start'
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

export const submitSignup = createServerFn({ method: 'POST' })
  .validator((data: { value: SignupValues; native?: boolean }) => data)
  .handler(({ data }) => signup(data))
