import { formOptions } from '@tanstack/react-form'
import { z } from 'zod'

const schema = z.object({
  username: z.string().min(3, 'Use at least 3 characters.'),
  age: z.number().int().min(12, 'You must be at least 12 to sign up.'),
})

export type FormValues = z.input<typeof schema>

export const formOpts = formOptions.strictSchema(schema, {
  defaultValues: {
    username: '',
    age: 0,
  },
  validators: [
    {
      triggers: ['change', 'server'],
      run: schema,
    },
  ],
})
