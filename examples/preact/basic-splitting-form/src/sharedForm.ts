import { formOptions } from '@tanstack/preact-form'
import type { TanStackForm } from '@tanstack/preact-form'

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
