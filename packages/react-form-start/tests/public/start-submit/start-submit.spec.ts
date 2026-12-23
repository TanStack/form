import { formOptions } from '@tanstack/form-core'
import { decode } from 'decode-formdata'
import { beforeEach, expect, it, vi } from 'vitest'
import { createStartForm } from '../../../src'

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

const { createStartSubmit } = createStartForm({})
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
      onResult: () => {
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

it('allows native submissions to opt out of persistence', async () => {
  const response = new Response('accepted')
  const signup = createStartSubmit(options)
    .handler(() => {})
    .withServerFn({
      ...native,
      cookieId: 'signup',
      persist: false,
      onResult: () => response,
    })
  expect(await signup({ data: post('Alice') })).toBe(response)
  expect(await signup.getServerState()).toBeUndefined()
})

it('saves only selected native results and skips native callbacks after hydration', async () => {
  const onResult = vi.fn(() => new Response())
  const signup = createStartSubmit(options)
    .handler(() => {})
    .withServerFn({
      ...native,
      cookieId: 'signup',
      persist: ({ result }) => !result.success,
      onResult,
    })
  const result = await signup({
    data: { value: { name: '', password: 'secret' } },
  })
  expect(result.success).toBe(false)
  expect(onResult).not.toHaveBeenCalled()
  expect(await signup.getServerState()).toBeUndefined()

  await signup({ data: post('') })
  expect((await signup.getServerState())?.success).toBe(false)
  await signup({ data: post('Alice') })
  expect(await signup.getServerState()).toBeUndefined()
  expect(onResult).toHaveBeenCalledTimes(2)
})

function persistentForm(cookieId: string, submit = createStartSubmit) {
  return submit(options)
    .handler(() => {})
    .withServerFn({
      ...native,
      cookieId,
      onResult: () => new Response(),
    })
}

it('keeps the same cookie ID independent across applications', async () => {
  const admin = createStartForm({ cookie: { prefix: 'admin' } })
  const store = createStartForm({ cookie: { prefix: 'store' } })
  const first = persistentForm('signup', admin.createStartSubmit)
  const second = persistentForm('signup', store.createStartSubmit)
  const unprefixed = persistentForm('signup')

  await first({ data: post('Alice') })
  await second({ data: post('Bob') })
  await unprefixed({ data: post('Carol') })
  expect([...cookies.keys()]).toEqual([
    '_tanstack_form_admin_signup',
    '_tanstack_form_store_signup',
    '_tanstack_form_signup',
  ])
  const copied = cookies.get('_tanstack_form_admin_signup')!
  expect((await first.getServerState())?.values?.name).toBe('Alice')
  expect((await second.getServerState())?.values?.name).toBe('Bob')
  expect((await unprefixed.getServerState())?.values?.name).toBe('Carol')
  expect(cookies.size).toBe(0)

  cookies.set('_tanstack_form_store_signup', copied)
  expect(await second.getServerState()).toBeUndefined()
})

it('keeps a prefixed form independent from an unprefixed ID containing the prefix', async () => {
  const admin = createStartForm({ cookie: { prefix: 'admin' } })
  const prefixed = persistentForm('signup', admin.createStartSubmit)
  const unprefixed = persistentForm('admin_signup')

  await prefixed({ data: post('Alice') })
  await unprefixed({ data: post('Bob') })

  expect([
    (await prefixed.getServerState())?.values?.name,
    (await unprefixed.getServerState())?.values?.name,
  ]).toEqual(['Alice', 'Bob'])
})

it('keeps form cookies independent and discards malformed state', async () => {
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
    onResult: () => new Response(),
  })
  await direct({ data: post('Alice') })
  expect(await direct.getServerState()).toMatchObject({
    success: true,
    values: undefined,
  })
})

it('expires saved results after 60 seconds by default or the configured lifetime', async () => {
  const start = Date.now()
  vi.setSystemTime(start)
  try {
    const forms = createStartForm({ cookie: { maxAgeSeconds: 120 } })
    const standard = persistentForm('signup')
    const extended = persistentForm('extended', forms.createStartSubmit)
    const expired = persistentForm('expired', forms.createStartSubmit)
    await standard({ data: post('Alice') })
    await extended({ data: post('Bob') })
    await expired({ data: post('Carol') })

    vi.setSystemTime(start + 60_000)
    expect(await standard.getServerState()).toBeUndefined()
    expect((await extended.getServerState())?.values?.name).toBe('Bob')

    vi.setSystemTime(start + 120_000)
    expect(await expired.getServerState()).toBeUndefined()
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

it('stores selected values in plaintext by default', async () => {
  const form = persistentForm('signup')
  await form({ data: post('Alice') })
  const [cookie] = cookies.values()
  expect(cookie).toContain('Alice')
  expect(cookie).not.toContain('secret')
})

it('uses application protection and never falls back to plaintext when opening fails', async () => {
  const store = new Map<string, string>()
  const forms = createStartForm({
    cookie: {
      protection: {
        async seal(payload) {
          store.set('token', payload)
          return 'token'
        },
        async open(cookie) {
          return store.get(cookie)
        },
      },
    },
  })
  const form = forms
    .createStartSubmit(options)
    .handler(() => {})
    .withServerFn({
      ...native,
      cookieId: 'signup',
      onResult: () => new Response(),
    })

  await form({ data: post('Alice') })
  expect([...cookies.values()]).toEqual(['token'])
  expect((await form.getServerState())?.values?.name).toBe('Alice')

  await persistentForm('signup')({ data: post('Bob') })
  expect(await form.getServerState()).toBeUndefined()
  expect(cookies.size).toBe(0)
})

it('overrides cookie protection for one form without changing the shared defaults', async () => {
  const forms = createStartForm({
    cookie: {
      protection: {
        seal: (payload) => 'shared:' + payload,
        open: (cookie) => cookie.slice('shared:'.length),
      },
    },
  })
  const submit = forms.createStartSubmit(options).handler(() => {})
  const onResult = () => new Response()
  const signup = submit.withServerFn({
    ...native,
    cookieId: 'signup',
    cookieProtection: {
      seal: (payload) => 'signup:' + payload,
      open: (cookie) => cookie.slice('signup:'.length),
    },
    onResult,
  })
  const login = submit.withServerFn({ ...native, cookieId: 'login', onResult })

  await signup({ data: post('Alice') })
  await login({ data: post('Bob') })
  expect([...cookies.values()]).toEqual([
    expect.stringMatching(/^signup:/),
    expect.stringMatching(/^shared:/),
  ])
  expect((await signup.getServerState())?.values?.name).toBe('Alice')
  expect((await login.getServerState())?.values?.name).toBe('Bob')
})
