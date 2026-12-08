import { formOptions } from '@tanstack/svelte-form'
import type { SvelteForm } from '@tanstack/svelte-form'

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

export type ProfileForm = SvelteForm<typeof sharedFormOptions>
