import { appFormOptions } from '../../hooks/form.tsx'
import type { TanStackForm } from '@tanstack/preact-form'

export const peopleFormOpts = appFormOptions({
  defaultValues: {
    fullName: '',
    email: '',
    phone: '',
    address: {
      line1: '',
      line2: '',
      city: '',
      state: '',
      zip: '',
    },
    emergencyContact: {
      fullName: '',
      phone: '',
    },
  },
  validators: [
    {
      triggers: ['change'],
      run: async ({ value, createErrorMap }) => {
        const errors = createErrorMap()

        if (!value.fullName) {
          errors.addFieldError('fullName', 'Full name is required')
        }
        if (!value.phone) {
          errors.addFieldError('phone', 'Phone is required')
        }
        if (!value.emergencyContact.fullName) {
          errors.addFieldError(
            'emergencyContact.fullName',
            'Emergency contact full name is required',
          )
        }
        if (!value.emergencyContact.phone) {
          errors.addFieldError(
            'emergencyContact.phone',
            'Emergency contact phone is required',
          )
        }

        return errors
      },
    },
  ],
})

export type PeopleForm = TanStackForm<typeof peopleFormOpts>
