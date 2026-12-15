import { formOptions } from '@tanstack/react-form'

export type SignupValues = {
  username: string
  password: string
}
const defaultValues: SignupValues = { username: '', password: '' }

export const signupOptions = formOptions({
  defaultValues,
  validators: [
    {
      triggers: ['change', 'server'],
      run: ({ value, createErrorMap }) => {
        const errors = createErrorMap()

        if (value.username.trim().length < 3) {
          errors.addFieldError('username', 'Use at least 3 characters.')
        }

        if (value.password.length < 8) {
          errors.addFieldError('password', 'Use at least 8 characters.')
        }

        return errors
      },
    },
  ],
})
