import { formOptions } from '@tanstack/svelte-form'
import type { TanStackForm } from '@tanstack/svelte-form'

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
