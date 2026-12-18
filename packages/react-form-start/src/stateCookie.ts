import {
  deleteCookie,
  getCookie,
  getRequestProtocol,
  setCookie,
} from '@tanstack/react-start/server'
import { parse, stringify } from 'devalue'

export interface CookieProtection {
  /**
   * Protects the serialized submission result, expiry time, form ID, and
   * prefix. Return the string to store in the cookie.
   *
   * If this callback throws or rejects, the submission fails before
   * `onResult` runs.
   */
  seal: (payload: string) => string | Promise<string>
  /**
   * Verifies the cookie and returns the original serialized payload.
   * Return `undefined` to discard an invalid cookie. If this callback
   * throws or rejects, `getServerState` also returns `undefined`.
   */
  open: (cookie: string) => string | undefined | Promise<string | undefined>
}

export interface StateCookieOptions {
  /**
   * Prefix for form cookie IDs. Choose a prefix and `cookieId` that give
   * each form a unique cookie name across applications sharing a domain.
   *
   * With `prefix: 'admin'` and `cookieId: 'signup'`, the cookie name
   * is `_tanstack_form_admin_signup`. Without a prefix, it is
   * `_tanstack_form_signup`.
   *
   * @default ''
   */
  prefix?: string
  /**
   * How long a saved submission result remains available, in seconds.
   * The server checks the same expiry time even if the browser keeps
   * the cookie longer. Reading the result deletes the cookie.
   *
   * @default 60
   */
  maxAgeSeconds?: number
  /**
   * Use `seal` to protect a saved result and `open` to verify it and
   * recover the original payload. Both callbacks can be asynchronous.
   * Set `cookieProtection` in `withServerFn` to override them for one form.
   *
   * @remarks
   * **Important:** Without these callbacks, the browser can read and
   * modify the saved result. Keep sensitive data out of plaintext cookies.
   *
   * @default The cookie contains unsigned plaintext.
   */
  protection?: CookieProtection
}

function encodeCookieNamePart(value: string) {
  return encodeURIComponent(value).replaceAll('_', '%5F')
}

function getCookieName(id: string, prefix: string | undefined) {
  const encodedId = encodeCookieNamePart(id)
  if (!prefix) {
    return `_tanstack_form_${encodedId}`
  }
  return `_tanstack_form_${encodeCookieNamePart(prefix)}_${encodedId}`
}

export function createStateCookie<T>(
  id: string,
  { protection, prefix, maxAgeSeconds = 60 }: StateCookieOptions,
) {
  const name = getCookieName(id, prefix)
  return {
    async save(state: T) {
      const payload = stringify([
        id,
        Date.now() + maxAgeSeconds * 1000,
        state,
        prefix,
      ])
      const value = protection ? await protection.seal(payload) : payload
      if (name.length + encodeURIComponent(value).length > 4000) {
        throw new RangeError(
          'Form state exceeds the cookie size limit. Use withRouteHandler() to submit without cookies.',
        )
      }
      setCookie(name, value, {
        path: '/',
        httpOnly: true,
        sameSite: 'lax',
        secure: getRequestProtocol() === 'https',
        maxAge: maxAgeSeconds,
      })
    },
    async read(): Promise<T | undefined> {
      const value = getCookie(name)
      if (value === undefined) return
      deleteCookie(name, { path: '/' })
      try {
        const payload = protection ? await protection.open(value) : value
        if (payload === undefined) return
        const [cookieId, expires, state, cookiePrefix = ''] = parse(payload)
        if (
          cookieId === id &&
          cookiePrefix === prefix &&
          typeof expires === 'number' &&
          expires > Date.now() &&
          typeof state?.success === 'boolean' &&
          typeof state['~tanstackForm']?.id === 'string' &&
          Array.isArray(state['~tanstackForm'].validationResults)
        )
          return state
      } catch {
        // Discard cookies that cannot be opened or decoded.
      }
      return undefined
    },
  }
}
