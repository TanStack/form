import { formOptions } from '@tanstack/react-form'
import type { ReactForm } from '@tanstack/react-form'

export const sharedFormOptions = formOptions({
  defaultValues: {
    firstName: '',
    lastName: '',
    address: {
      street: '',
      country: '',
    },
  },
})

export type ProfileForm = ReactForm<typeof sharedFormOptions>
