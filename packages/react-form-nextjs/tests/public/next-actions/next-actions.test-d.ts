import { formOptions } from '@tanstack/form-core'
import { expectTypeOf, it } from 'vitest'
import { createNextActions } from '../../../src'

const options = formOptions({
  defaultValues: { name: '' },
  validators: [
    {
      triggers: ['server'],
      run: ({ value, createOutput }) => createOutput(value.name.length),
    },
  ],
})

it('requires a decoder for native submissions and restoration', () => {
  const actions = createNextActions(options, { onSubmit: () => undefined })
  expectTypeOf(actions.submit).parameters.toEqualTypeOf<[{ name: string }]>()
  // @ts-expect-error No action is available without a decoder.
  actions.action
  // @ts-expect-error Native submissions require a restoration policy.
  createNextActions(options, {
    decode: () => ({ name: '' }),
    onSubmit: () => {},
  })
  // @ts-expect-error Restoration requires a decoder.
  createNextActions(options, {
    onSubmit: () => undefined,
    getValuesToRestore: () => ({ name: '' }),
  })
  createNextActions(options, {
    onSubmit: () => undefined,
    // @ts-expect-error The decoder must return the form values.
    decode: () => ({ name: 1 }),
    getValuesToRestore: () => undefined,
  })
  // @ts-expect-error Next.js handlers cannot supply additional arguments.
  createNextActions(options, { onSubmit: (_, id: string) => {} })
})

it('preserves validator outputs, success data and submission errors on both paths', async () => {
  const { submit, action } = createNextActions(options, {
    decode: async (data) => ({ name: String(data.get('name')) }),
    getValuesToRestore: (value) => {
      expectTypeOf(value).toEqualTypeOf<{ name: string }>()
      return value
    },
    onSubmit: ({ validatorOutputs, createOutput, createValidationError }) => {
      const [length] = validatorOutputs
      expectTypeOf(length).toEqualTypeOf<number>()
      if (!length)
        return createValidationError({ message: 'Required', code: 42 })
      return createOutput({ length })
    },
  })
  expectTypeOf(action).parameters.toEqualTypeOf<[unknown, FormData]>()
  expectTypeOf(action).returns.toEqualTypeOf<ReturnType<typeof submit>>()
  const result = await action(undefined, new FormData())
  if (result.success)
    expectTypeOf(result.data).toEqualTypeOf<{ length: number }>()
  formOptions({
    ...options,
    serverState: result,
    onSubmit: ({ value }) => submit(value),
    onSubmitInvalid: ({ formApi }) => {
      expectTypeOf(formApi.state.errors).toEqualTypeOf<
        Array<{ message: string; code: number }>
      >()
    },
  })
})

it('accepts shared options with a typed client submit callback', () => {
  const shared = formOptions({
    defaultValues: { name: '' },
    onSubmitMeta: { draft: false },
    onSubmit: ({ meta }) => meta.draft,
  })
  const { submit } = createNextActions(shared, {
    onSubmit: ({ value, validatorOutputs }) => {
      expectTypeOf(value).toEqualTypeOf<{ name: string }>()
      expectTypeOf(validatorOutputs).toEqualTypeOf<[]>()
    },
  })
  expectTypeOf(submit).parameters.toEqualTypeOf<[{ name: string }]>()
})
