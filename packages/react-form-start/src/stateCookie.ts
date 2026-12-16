import {
  deleteCookie,
  getCookie,
  getRequestProtocol,
  setCookie,
} from '@tanstack/react-start/server'
import { parse, stringify } from 'devalue'

const maxAge = 60
const encoder = new TextEncoder()
let localKey: Promise<CryptoKey> | undefined

async function getKey(secret?: string) {
  if (secret === undefined) {
    return (localKey ??= crypto.subtle.generateKey(
      { name: 'AES-GCM', length: 256 },
      false,
      ['encrypt', 'decrypt'],
    ))
  }
  const bytes = encoder.encode(secret)
  if (bytes.length < 32)
    throw new Error('cookieSecret must contain at least 32 bytes')
  const hash = await crypto.subtle.digest('SHA-256', bytes)
  return crypto.subtle.importKey('raw', hash, 'AES-GCM', false, [
    'encrypt',
    'decrypt',
  ])
}

export function createStateCookie<T>(id: string, secret?: string) {
  const name = '_tanstack_form_' + encodeURIComponent(id)
  const additionalData = encoder.encode(name)
  return {
    async save(state: T) {
      const iv = crypto.getRandomValues(new Uint8Array(12))
      const payload = encoder.encode(
        stringify([Date.now() + maxAge * 1000, state]),
      )
      // Reserve room for the nonce, authentication tag and cookie attributes.
      if (payload.length > 2900)
        throw new RangeError('Form state exceeds the cookie size limit')
      const encrypted = await crypto.subtle.encrypt(
        { name: 'AES-GCM', iv, additionalData },
        await getKey(secret),
        payload,
      )
      const value = btoa(
        String.fromCharCode(...iv, ...new Uint8Array(encrypted)),
      )
        .replaceAll('+', '-')
        .replaceAll('/', '_')
        .replaceAll('=', '')
      if (name.length + value.length > 4000)
        throw new RangeError('Form state exceeds the cookie size limit')
      setCookie(name, value, {
        path: '/',
        httpOnly: true,
        sameSite: 'lax',
        secure: getRequestProtocol() === 'https',
        maxAge,
      })
    },
    async read(): Promise<T | undefined> {
      const value = getCookie(name)
      if (value === undefined) return
      deleteCookie(name, { path: '/' })
      const key = await getKey(secret)
      try {
        const bytes = Uint8Array.from(
          atob(value.replaceAll('-', '+').replaceAll('_', '/')),
          (c) => c.charCodeAt(0),
        )
        const decrypted = await crypto.subtle.decrypt(
          { name: 'AES-GCM', iv: bytes.subarray(0, 12), additionalData },
          key,
          bytes.subarray(12),
        )
        const [expires, state] = parse(new TextDecoder().decode(decrypted)) as [
          number,
          T,
        ]
        return expires > Date.now() ? state : undefined
      } catch {
        // Invalid, tampered or encrypted with a previous key.
        return undefined
      }
    },
  }
}
