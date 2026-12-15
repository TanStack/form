'use server'

import { createServerSubmit } from '@tanstack/react-form'
import { decode } from 'decode-formdata'
import { getProfile, updateProfile } from './db'
import { profileOptions } from './form-options'
import type { ProfileValues } from './form-options'

const saveProfile = createServerSubmit(profileOptions, {
  onSubmit: async (
    { value, createValidationError, createOutput },
    userId: string,
  ) => {
    const profile = await updateProfile(userId, value.username.trim())
    if (!profile) {
      return createValidationError({
        fields: { username: 'Server: This username is taken' },
      })
    }

    return createOutput(profile)
  },
  restoreValues: (ctx) => {
    // Restore with the saved data instead of the submitted value
    if (ctx.success) return ctx.data
    return ctx.value
  },
})

export async function submitProfile(input: ProfileValues | FormData) {
  const { id: userId } = await getProfile()

  let result
  if (input instanceof FormData) {
    // No-JS submission, decode and let it restore values on load
    result = await saveProfile({ value: decode(input), restore: true }, userId)
  } else {
    result = await saveProfile({ value: input }, userId)
  }

  if (result.success) {
    console.info('Updated profile', result.data.id)
  }

  return result
}

export async function submitProfileAction(_previous: unknown, data: FormData) {
  return submitProfile(data)
}
