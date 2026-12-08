import { formOptions } from '@tanstack/preact-form'
import type { PreactForm } from '@tanstack/preact-form'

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

export type ProfileForm = PreactForm<typeof sharedFormOptions>
