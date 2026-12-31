import { formOptions } from '@tanstack/solid-form'
import type { TanStackForm } from '@tanstack/solid-form'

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
