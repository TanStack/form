import { createStartForm } from '@tanstack/react-form-start'
import { sealData, unsealData } from 'iron-session'

const maxAgeSeconds = 120

function getCookieOptions() {
  const password =
    process.env.SESSION_SECRET ??
    'This is a public example secret. Never use it in production.'

  if (password.length < 32) {
    throw new Error('SESSION_SECRET must be at least 32 characters')
  }
  return { password, ttl: maxAgeSeconds }
}

export const { createStartSubmit } = createStartForm({
  cookie: {
    prefix: 'example',
    maxAgeSeconds,
    protection: {
      seal: (payload) => sealData({ payload }, getCookieOptions()),
      open: async (cookie) => {
        const { payload } = await unsealData<{ payload?: string }>(
          cookie,
          getCookieOptions(),
        )
        return payload
      },
    },
  },
})
