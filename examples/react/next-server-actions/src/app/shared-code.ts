import { formOptions } from '@tanstack/react-form'
import type { ReactForm } from '@tanstack/react-form'

export const formOpts = formOptions({
  defaultValues: {
    firstName: '',
    age: 0,
  },
  validators: [
    {
      triggers: ['change'],
      run: ({ value, createErrorMap }) => {
        const errors = createErrorMap()

        if (value.age < 8) {
          errors.addFieldError(
            'age',
            'Client validation: You must be at least 8',
          )
        }

        return errors
      },
    },
    {
      triggers: ['server'],
      skipOnSubmit: true,
      run: ({ value, createErrorMap }) => {
        const errors = createErrorMap()

        if (value.age < 12) {
          errors.addFieldError(
            'age',
            'Server validation: You must be at least 12 to sign up',
          )
        }

        return errors
      },
    },
  ],
})

export type SignupForm = ReactForm<typeof formOpts>
