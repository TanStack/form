import { formOptions } from '@tanstack/react-form'

export type ProfileValues = {
  username: string
}
const defaultValues: ProfileValues = { username: '' }

export const profileOptions = formOptions({
  defaultValues,
  validators: [
    {
      triggers: ['server'],
      skipOnSubmit: true,
      run: ({ value, createErrorMap }) => {
        const errors = createErrorMap()

        if (value.username.trim().length < 3) {
          errors.addFieldError('username', 'Use at least 3 characters.')
        }

        return errors
      },
    },
  ],
})
