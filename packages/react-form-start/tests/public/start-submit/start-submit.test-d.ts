import { formOptions } from '@tanstack/form-core'
import { createMiddleware, createServerFn } from '@tanstack/react-start'
import { decode } from 'decode-formdata'
import { expectTypeOf, it } from 'vitest'
import { createStartForm, useFormSubmit } from '../../../src'

const options = formOptions({
  defaultValues: { name: '' },
  onSubmitMeta: { draft: false },
  validators: [
    { triggers: ['change'], run: () => undefined },
    {
      triggers: ['server'],
      run: ({ value, createOutput }) => createOutput(value.name.length),
    },
  ],
  onSubmit: ({ meta }) => meta.draft,
})
const { createStartSubmit } = createStartForm({
  cookie: {
    prefix: 'example',
    protection: {
      seal: async (payload) => payload,
      open: (cookie) => cookie,
    },
  },
})
const builder = createStartSubmit(options)
const signup = builder.handler(
  ({ validatorOutputs, createOutput, createValidationError }) => {
    expectTypeOf(validatorOutputs).toEqualTypeOf<[undefined, number]>()
    const [, length] = validatorOutputs
    if (!length) return createValidationError({ message: 'Required', code: 42 })
    return createOutput({ length })
  },
)
const route = signup.withRouteHandler({
  decode,
  getValuesToRestore: (value) => value,
})
const direct = signup.withServerFn({
  cookieId: 'test',
  cookieProtection: {
    seal: (payload) => payload,
    open: (cookie) => cookie,
  },
  decode,
  getValuesToRestore: () => undefined,
  persist: ({ result }) => {
    if (result.success)
      expectTypeOf(result.data).toEqualTypeOf<{ length: number }>()
    return !result.success
  },
  onResult: ({ result }) => {
    if (result.success)
      expectTypeOf(result.data).toEqualTypeOf<{ length: number }>()
    return new Response()
  },
})
const submit = createServerFn({ method: 'POST' })
  .validator(signup.validator)
  .handler(signup)
const routeSubmit = createServerFn({ method: 'POST' })
  .validator(route.validator)
  .handler(route)
const directSubmit = createServerFn({ method: 'POST' })
  .validator(direct.validator)
  .handler(direct)
const read = createServerFn().handler(direct.getServerState)

it('preserves the same result through Start, the loader and the submit callback', async () => {
  const result = await routeSubmit({ data: new FormData() })
  expectTypeOf(result).toEqualTypeOf<Awaited<ReturnType<typeof submit>>>()
  expectTypeOf(result).toEqualTypeOf<Awaited<ReturnType<typeof directSubmit>>>()
  expectTypeOf(await read()).toEqualTypeOf<typeof result | undefined>()
  const onSubmit = useFormSubmit(routeSubmit)
  expectTypeOf(onSubmit).parameters.toEqualTypeOf<
    [{ value: { name: string } }]
  >()
  expectTypeOf(useFormSubmit(directSubmit)).toEqualTypeOf<typeof onSubmit>()
  expectTypeOf(useFormSubmit(submit)).toEqualTypeOf<typeof onSubmit>()
  if (result.success)
    expectTypeOf(result.data).toEqualTypeOf<{ length: number }>()
  formOptions({
    ...options,
    serverState: await read(),
    onSubmit,
    onSubmitInvalid: ({ formApi }) => {
      expectTypeOf(formApi.state.errors).toEqualTypeOf<
        Array<{ message: string; code: number }>
      >()
    },
  })
  // @ts-expect-error Only the route accepts programmatic FormData.
  directSubmit({ data: new FormData() })
  // @ts-expect-error Structured input must match the shared options.
  routeSubmit({ data: { value: { name: 1 } } })
})

it('requires one native strategy with a decoder and restoration policy', () => {
  // @ts-expect-error A handler must be defined first.
  builder.withRouteHandler
  // @ts-expect-error Only the cookie strategy has a reader.
  route.getServerState
  // @ts-expect-error Strategies are terminal.
  route.withServerFn
  // @ts-expect-error Strategies are terminal.
  direct.withRouteHandler
  // @ts-expect-error Restoration requires an explicit selection.
  signup.withRouteHandler({ decode })
  // @ts-expect-error Cookies require an explicit selection.
  signup.withServerFn({ cookieId: 'x', decode, onResult: () => new Response() })
  signup.withRouteHandler({
    // @ts-expect-error Decoders must return the form values.
    decode: () => ({ name: 1 }),
    getValuesToRestore: () => undefined,
  })
})

it('accepts explicitly forwarded middleware arguments', () => {
  const auth = createMiddleware({ type: 'function' }).server(({ next }) =>
    next({ context: { userId: 42 } }),
  )
  const save = builder.handler(({ createOutput }, userId: number) =>
    createOutput(userId),
  )
  createServerFn({ method: 'POST' })
    .middleware([auth])
    .validator(save.validator)
    .handler((ctx) => save(ctx, ctx.context.userId))
  // @ts-expect-error The handler requires the user ID.
  save({ data: { value: { name: '' } } })
})
