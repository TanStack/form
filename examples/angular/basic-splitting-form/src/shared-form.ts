import { formOptions } from '@tanstack/angular-form'
import type { TanStackForm } from '@tanstack/angular-form'

export const sharedFormOptions = formOptions({
  defaultValues: {
    firstName: '',
    lastName: '',
    address: { street: '', country: '' },
  },
})

export type ProfileForm = TanStackForm<typeof sharedFormOptions>
