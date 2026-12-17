import { createStartSubmit } from '@tanstack/react-form-start'
import { redirect } from '@tanstack/react-router'
import { createServerFn } from '@tanstack/react-start'
import { options } from './form-options'

const signup = createStartSubmit(options).handler(
  ({ validatorOutputs: [parsed], createValidationError, reset }) => {
    if (parsed.username.toLowerCase() === 'admin') {
      return createValidationError({ fields: { username: 'Name taken' } })
    }
    // Save parsed.username here.
    reset(undefined, { keepSubmitStatus: true })
  },
)

const native = {
  decode(data: FormData) {
    const username = data.get('username')
    return { username: typeof username === 'string' ? username : '' }
  },
  getValuesToRestore({ username }: { username: string }) {
    return username.length <= 100 ? { username } : undefined
  },
}

const handler = signup.withServerFn({
  ...native,
  cookieId: 'signup',
  onResult: ({ persist }) => {
    persist()
    throw redirect({ to: '/', statusCode: 303 })
  },
})

export const submitSignup = createServerFn({ method: 'POST' })
  .validator(handler.validator)
  .handler(handler)

export const getSignupState = createServerFn().handler(handler.getServerState)
