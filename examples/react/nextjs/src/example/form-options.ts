import { formOptions } from '@tanstack/react-form'
import { z } from 'zod'

const signupSchema = z.object({
  username: z.string().trim().min(3, 'Use at least 3 characters.'),
  password: z.string().min(8, 'Use at least 8 characters.'),
})

export type SignupValues = z.input<typeof signupSchema>

export const signupOptions = formOptions.strictSchema(signupSchema, {
  defaultValues: { username: '', password: '' },
  validators: [
    {
      triggers: ['change', 'server'],
      run: signupSchema,
    },
  ],
})
