import { formOptions } from '@tanstack/form-core'
import { decode } from 'decode-formdata'
import { beforeEach, expect, it, vi } from 'vitest'
import { createStartSubmit } from '../../../src'

const cookies = vi.hoisted(() => new Map<string, string>())
vi.mock('@tanstack/react-start/server', () => ({
  getCookie: (name: string) => cookies.get(name),
  deleteCookie: (name: string) => cookies.delete(name),
  setCookie: (name: string, value: string) => cookies.set(name, value),
  getRequestProtocol: () => 'https',
}))
beforeEach(() => {
  cookies.clear()
})

const options = formOptions({
  defaultValues: { name: '', password: '' },
  validators: [
    {
      triggers: ['server'],
      run: ({ value, createOutput }) =>
        value.name ? createOutput(value.name.trim()) : 'Name required',
    },
  ],
})
function post(name: string) {
  const data = new FormData()
  data.set('name', name)
  data.set('password', 'secret')
  return data
}
const native = {
  decode,
  getValuesToRestore: ({ name }: { name: string }) => ({ name, password: '' }),
}

it('runs server validation and forwards explicit arguments on both paths', async () => {
  const save = createStartSubmit(options).handler(
    ({ validatorOutputs, createOutput }, id: number) =>
      createOutput([validatorOutputs[0], id]),
  )
  const route = save.withRouteHandler({
    ...native,
    decode: async (data) => decode(data),
  })
  const value = { name: ' Alice ', password: 'secret' }
  const hydrated = await route({ data: route.validator({ value }) }, 42)
  expect(hydrated).toMatchObject({ success: true, data: ['Alice', 42] })
  expect(hydrated).not.toHaveProperty('values')
  expect(
    await route({ data: route.validator(post(value.name)) }, 42),
  ).toMatchObject({
    success: true,
    data: ['Alice', 42],
    values: { name: ' Alice ', password: '' },
  })
})

it('never trusts a native flag on structured input', async () => {
  const value = { name: 'Alice', password: 'secret' }
  const input = { value, native: true }
  const save = createStartSubmit(options).handler(() => {})
  expect(await save({ data: save.validator(input) })).not.toHaveProperty(
    'values',
  )
  expect(() => save.validator(JSON.parse('{}'))).toThrow(TypeError)
})

it('does not run submission logic when decoding fails', async () => {
  const submit = vi.fn(() => undefined)
  const route = createStartSubmit(options)
    .handler(submit)
    .withRouteHandler({
      ...native,
      decode: async () => {
        throw new Error('Invalid input')
      },
    })
  await expect(route({ data: post('Alice') })).rejects.toThrow('Invalid input')
  expect(submit).not.toHaveBeenCalled()
})

it('saves only selected values on failure and respects a successful reset across redirects', async () => {
  const redirect = new Response(null, { status: 303 })
  const signup = createStartSubmit(options)
    .handler(({ reset }) => reset(undefined, { keepSubmitStatus: true }))
    .withServerFn({
      ...native,
      cookieId: 'signup',
      onResult: ({ persist }) => {
        persist()
        throw redirect
      },
    })
  expect(await signup.getServerState()).toBeUndefined()
  await expect(signup({ data: signup.validator(post('')) })).rejects.toBe(
    redirect,
  )
  expect(await signup.getServerState()).toMatchObject({
    success: false,
    values: { name: '', password: '' },
  })
  expect(await signup.getServerState()).toBeUndefined()
  await expect(signup({ data: post('Alice') })).rejects.toBe(redirect)
  const result = await signup.getServerState()
  expect(result?.success).toBe(true)
  expect(result).not.toHaveProperty('values')
})

it('leaves persistence optional and skips native callbacks for hydrated requests', async () => {
  const response = new Response('accepted')
  const onResult = vi.fn(() => response)
  const signup = createStartSubmit(options)
    .handler(() => {})
    .withServerFn({ ...native, cookieId: 'signup', onResult })
  const result = await signup({
    data: { value: { name: 'Alice', password: 'secret' } },
  })
  expect(result.success).toBe(true)
  expect(onResult).not.toHaveBeenCalled()
  expect(await signup({ data: post('Alice') })).toBe(response)
  expect(await signup.getServerState()).toBeUndefined()
})

function persistentForm(cookieId: string, cookieSecret?: string) {
  return createStartSubmit(options)
    .handler(() => {})
    .withServerFn({
      ...native,
      cookieId,
      cookieSecret,
      onResult: ({ persist }) => {
        persist()
        return new Response()
      },
    })
}

it('keeps form cookies independent and discards tampered state', async () => {
  const first = persistentForm('first')
  const second = persistentForm('second')
  await first({ data: post('Alice') })
  await second({ data: post('Bob') })
  expect((await second.getServerState())?.values?.name).toBe('Bob')
  expect((await first.getServerState())?.values?.name).toBe('Alice')
  await first({ data: post('Alice') })
  for (const name of cookies.keys()) cookies.set(name, 'invalid')
  expect(await first.getServerState()).toBeUndefined()
  expect(cookies.size).toBe(0)
})

it('fails closed when untyped callers omit the restoration policy', async () => {
  const save = createStartSubmit(options).handler(() => {})
  // @ts-expect-error Simulate JavaScript callers.
  const route = save.withRouteHandler({ decode })
  expect((await route({ data: post('Alice') })).values).toBeUndefined()
  // @ts-expect-error Simulate JavaScript callers.
  const direct = save.withServerFn({
    decode,
    cookieId: 'signup',
    onResult: ({ persist }) => {
      persist()
      return new Response()
    },
  })
  await direct({ data: post('Alice') })
  expect(await direct.getServerState()).toMatchObject({
    success: true,
    values: undefined,
  })
})

it('expires saved state even when the browser keeps the cookie', async () => {
  const form = persistentForm('signup')
  await form({ data: post('Alice') })
  try {
    vi.setSystemTime(Date.now() + 61_000)
    expect(await form.getServerState()).toBeUndefined()
  } finally {
    vi.useRealTimers()
  }
})

it('reports oversized form state instead of losing it during a redirect', async () => {
  const form = persistentForm('signup')
  await expect(form({ data: post('a'.repeat(4096)) })).rejects.toThrow(
    RangeError,
  )
  expect(await form.getServerState()).toBeUndefined()
})

it('reads state across handlers that share a secret and rejects a different key', async () => {
  const secret = 'a'.repeat(32)
  const form = persistentForm('signup', secret)
  await form({ data: post('Alice') })
  const reader = persistentForm('signup', secret)
  expect((await reader.getServerState())?.values?.name).toBe('Alice')
  await form({ data: post('Alice') })
  const rotated = persistentForm('signup', 'b'.repeat(32))
  expect(await rotated.getServerState()).toBeUndefined()
})
