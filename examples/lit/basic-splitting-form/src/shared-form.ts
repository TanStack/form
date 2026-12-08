import { formOptions } from '@tanstack/lit-form'
import type { LitForm } from '@tanstack/lit-form'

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

export type ProfileForm = LitForm<typeof sharedFormOptions>
