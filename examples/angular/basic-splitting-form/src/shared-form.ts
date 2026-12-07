import { formOptions } from '@tanstack/angular-form'
import type { AngularForm } from '@tanstack/angular-form'

export const sharedFormOptions = formOptions({
  defaultValues: {
    firstName: '',
    lastName: '',
    address: { street: '', country: '' },
  },
})

export type ProfileForm = AngularForm<typeof sharedFormOptions>
