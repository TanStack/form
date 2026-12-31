import { formOptions } from '@tanstack/lit-form'
import type { TanStackForm } from '@tanstack/lit-form'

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

export type ProfileForm = TanStackForm<typeof sharedFormOptions>
