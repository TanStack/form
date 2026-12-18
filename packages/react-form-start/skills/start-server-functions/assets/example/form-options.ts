import { formOptions } from '@tanstack/react-form'
import { z } from 'zod'

const schema = z.object({
  username: z.string().trim().min(3, 'Use at least 3 characters.'),
})

export const options = formOptions.strictSchema(schema, {
  defaultValues: { username: '' },
  validators: [{ run: schema, triggers: ['change', 'server'] }],
})
