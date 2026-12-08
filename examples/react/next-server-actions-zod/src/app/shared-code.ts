import { formOptions } from '@tanstack/react-form'
import { z } from 'zod'
import type { ReactForm } from '@tanstack/react-form'

const clientSchema = z.object({
  age: z.number().min(8),
})

const serverSchema = z.object({
  age: z.number().min(12),
})

export const formOpts = formOptions.strictSchema(clientSchema, {
  defaultValues: {
    age: 0,
  },
  validators: [
    {
      triggers: ['change'],
      run: clientSchema,
    },
    {
      triggers: ['server'],
      skipOnSubmit: true,
      run: serverSchema,
    },
  ],
})

export type SignupForm = ReactForm<typeof formOpts>
