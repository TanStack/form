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

        if (value.username.length < 3) {
          errors.addFieldError(
            'username',
            prefix + 'Use at least 3 characters.',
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
