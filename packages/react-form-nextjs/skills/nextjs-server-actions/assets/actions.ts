'use server'

import { createNextActions } from '@tanstack/react-form-nextjs'
import { options } from './form-options'

const { submit, action } = createNextActions(options, {
  decode: (data) => {
    const username = data.get('username')
    return { username: typeof username === 'string' ? username : '' }
  },
  getValuesToRestore: ({ username }) => ({ username }),
  onSubmit: ({ validatorOutputs: [parsed], createValidationError, reset }) => {
    if (parsed.username.toLowerCase() === 'admin') {
      return createValidationError({ fields: { username: 'Name taken' } })
    }
    // Save parsed.username here.
    reset(undefined, { keepSubmitStatus: true })
  },
})

export { submit, action }
