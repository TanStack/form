import { formOptions } from '@tanstack/react-form'

export type FormValues = {
  username: string
  age: number
}
const defaultValues: FormValues = {
  username: '',
  age: 0,
}

export const formOpts = formOptions({
  defaultValues,
  validators: [
    {
      // This validator runs on submit, change AND server
      triggers: ['change', 'server'],
      run: ({ value, event, createErrorMap }) => {
        const errors = createErrorMap()
        const prefix = event === 'server' ? 'Server: ' : ''

        if (!/^[a-z0-9_]{3,20}$/.test(value.username)) {
          errors.addFieldError(
            'username',
            prefix + 'Use 3 to 20 lowercase letters, numbers, or underscores.',
          )
        }

        if (value.age < 12) {
          errors.addFieldError(
            'age',
            prefix + 'You must be at least 12 to sign up.',
          )
        }

        return errors
      },
    },
  ],
})
