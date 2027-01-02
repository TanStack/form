import { describe, expect, it, onTestFinished, vi } from 'vitest'
import { z } from 'zod'
import { createServerSubmit, formOptions } from '../src'
import { InternalFormApi } from '../src/FormApi/FormApi.lib'
import { InternalFormGroupApi } from '../src/FormGroupApi/FormGroupApi.lib'
import type { FormValidatorClientContext } from '../src'

describe('validator outputs', () => {
  it('forwards arbitrary payloads without mutation or loss of identity', async () => {
    const payloads = [
      undefined,
      null,
      false,
      0,
      '',
      1n,
      Symbol('payload'),
      Object.freeze({ message: 'This is data', fields: { name: 'Also data' } }),
      Object.freeze(['data']),
      () => 'data',
    ]
    const onSubmit = vi.fn()
    const form = new InternalFormApi(
      formOptions({
        defaultValues: { name: 'Tony' },
        validators: payloads.map((payload) => ({
          run: ({
            createOutput,
          }: FormValidatorClientContext<
            { name: string },
            'submit',
            undefined
          >) => createOutput(payload),
          triggers: [],
        })),
        onSubmit,
      }),
    )

    await form.handleSubmit()

    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        value: { name: 'Tony' },
        validatorOutputs: payloads,
      }),
    )
    const { validatorOutputs } = onSubmit.mock.lastCall![0]
    for (const [index, payload] of payloads.entries()) {
      expect(validatorOutputs[index]).toBe(payload)
    }
    expect(form.state.errors).toEqual([])
    expect(form.state.isSubmitSuccessful).toBe(true)
  })

  it('aligns schema, sync, async, absent, and skipped outputs by validator index', async () => {
    const skipped = vi.fn()
    const onSubmit = vi.fn()
    const form = new InternalFormApi(
      formOptions({
        defaultValues: { name: ' Tony ' },
        validators: [
          { run: z.object({ name: z.string().trim() }), triggers: [] },
          {
            run: ({ value, createOutput }) => createOutput(value.name.length),
            triggers: [],
          },
          {
            run: async ({ value, createOutput }) =>
              createOutput(value.name.trim().toUpperCase()),
            triggers: [],
          },
          { run: () => undefined, triggers: [] },
          { run: skipped, triggers: [], skipOnSubmit: true },
        ],
        onSubmit,
      }),
    )

    await form.handleSubmit()

    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        value: { name: ' Tony ' },
        validatorOutputs: [{ name: 'Tony' }, 6, 'TONY', undefined, undefined],
      }),
    )
    expect(skipped).not.toHaveBeenCalled()
  })

  it('keeps error branches as errors and accepts a later output branch', async () => {
    const onSubmit = vi.fn()
    const form = new InternalFormApi(
      formOptions({
        defaultValues: { name: '' },
        validators: [
          {
            run: ({ value, createOutput }) => {
              if (!value.name) return { message: 'Required', code: 'required' }
              return createOutput({ name: value.name.trim() })
            },
            triggers: [],
          },
        ],
        onSubmit,
      }),
    )

    await form.handleSubmit()

    expect(onSubmit).not.toHaveBeenCalled()
    expect(form.state.errors).toEqual([
      { message: 'Required', code: 'required' },
    ])

    form.setFieldValue('name', ' Tony ')
    await form.handleSubmit()

    expect(form.state.errors).toEqual([])
    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({ validatorOutputs: [{ name: 'Tony' }] }),
    )
  })

  it('clears earlier outputs when a later submission skips or succeeds without output', async () => {
    let shouldSkipOnSubmit = false
    let produceOutput = true
    const onSubmit = vi.fn()
    const form = new InternalFormApi({
      defaultValues: { name: 'Tony' },
      validators: [
        {
          run: ({ value, createOutput }) =>
            produceOutput ? createOutput(value.name) : [],
          skipOnSubmit: () => shouldSkipOnSubmit,
          triggers: [],
        },
      ],
      onSubmit,
    })

    await form.handleSubmit()
    expect(onSubmit).toHaveBeenLastCalledWith(
      expect.objectContaining({ validatorOutputs: ['Tony'] }),
    )

    shouldSkipOnSubmit = true
    await form.handleSubmit()
    expect(onSubmit).toHaveBeenLastCalledWith(
      expect.objectContaining({ validatorOutputs: [undefined] }),
    )

    shouldSkipOnSubmit = false
    await form.handleSubmit()
    expect(onSubmit).toHaveBeenLastCalledWith(
      expect.objectContaining({ validatorOutputs: ['Tony'] }),
    )

    produceOutput = false
    await form.handleSubmit()
    expect(onSubmit).toHaveBeenLastCalledWith(
      expect.objectContaining({ validatorOutputs: [undefined] }),
    )
  })

  it('treats change and blur outputs as success without retaining them for submission', async () => {
    const onSubmit = vi.fn()
    const nextValidator = vi.fn(() => undefined)
    const form = new InternalFormApi(
      formOptions({
        defaultValues: { name: 'Tony' },
        validators: [
          {
            run: ({ createOutput }) => createOutput('event output'),
            triggers: ['change', 'blur'],
            skipOnSubmit: true,
          },
          {
            run: nextValidator,
            triggers: ['change', 'blur'],
            bailIfInvalid: true,
          },
        ],
        onSubmit,
      }),
    )

    const changeErrors = await form.validate('change')
    const blurErrors = await form.validate('blur')

    expect(changeErrors).toEqual([])
    expect(blurErrors).toEqual([])
    expect(nextValidator).toHaveBeenCalledWith(
      expect.objectContaining({ event: 'blur' }),
    )

    await form.handleSubmit()
    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({ validatorOutputs: [undefined, undefined] }),
    )
  })

  it('treats sync and async mount outputs as success and preserves synchronous mount work', async () => {
    for (const asyncOutput of [false, true]) {
      const nextValidator = vi.fn(() => undefined)
      const onSubmit = vi.fn()
      const form = new InternalFormApi({
        defaultValues: { name: 'Tony' },
        validators: [
          {
            run: ({ createOutput }) =>
              asyncOutput
                ? Promise.resolve(createOutput('mount output'))
                : createOutput('mount output'),
            skipOnSubmit: true,
            triggers: ['mount'],
          },
          {
            run: nextValidator,
            triggers: ['mount'],
            bailIfInvalid: true,
          },
        ],
        onSubmit,
      })

      const cleanup = form.mount()
      onTestFinished(cleanup)
      if (!asyncOutput) expect(nextValidator).toHaveBeenCalled()
      await expect.poll(() => form.state.isValidating).toBe(false)

      expect(nextValidator).toHaveBeenCalledWith(
        expect.objectContaining({ event: 'mount' }),
      )
      expect(form.state.errors).toEqual([])

      await form.handleSubmit()
      expect(onSubmit).toHaveBeenCalledWith(
        expect.objectContaining({ validatorOutputs: [undefined, undefined] }),
      )
    }
  })

  it('provides group outputs from fresh validation and clears skipped slots', async () => {
    let shouldSkipOnSubmit = false
    const onSubmit = vi.fn()
    const form = new InternalFormApi({
      defaultValues: { guest: { name: ' Tony ' } },
    })
    const group = new InternalFormGroupApi({
      form,
      name: 'guest',
      validators: [
        {
          run: async ({ value, createOutput }) =>
            createOutput({ name: value.name.trim() }),
          skipOnSubmit: () => shouldSkipOnSubmit,
          triggers: ['mount', 'change'],
        },
      ],
      onSubmit,
    })

    group.mount()
    onTestFinished(() => group._cleanup())
    await expect.poll(() => group.state.isValidating).toBe(false)
    const errors = await group.validate('change')
    expect(errors).toEqual([])
    expect(group.state.errors).toEqual([])

    await group.handleSubmit()
    expect(onSubmit).toHaveBeenLastCalledWith(
      expect.objectContaining({ validatorOutputs: [{ name: 'Tony' }] }),
    )

    shouldSkipOnSubmit = true
    await group.handleSubmit()
    expect(onSubmit).toHaveBeenLastCalledWith(
      expect.objectContaining({ validatorOutputs: [undefined] }),
    )
  })

  it('returns separate server outputs only for server-triggered validators', async () => {
    const options = formOptions({
      defaultValues: { name: '' },
      validators: [
        {
          run: ({ createOutput }) => createOutput('client'),
          triggers: ['change'],
        },
        { run: z.object({ name: z.string().trim() }), triggers: ['server'] },
        {
          run: async ({ value, createOutput }) =>
            createOutput(value.name.length),
          triggers: ['server'],
          skipOnSubmit: true,
        },
      ],
    })

    const submit = createServerSubmit(options, {
      onSubmit: ({ validatorOutputs, createOutput }) =>
        createOutput(validatorOutputs),
    })
    expect(await submit({ value: { name: ' Tony ' } })).toMatchObject({
      success: true,
      data: [undefined, { name: 'Tony' }, 6],
    })
  })

  it('consumes output wrappers before serializing failed server validation', async () => {
    const options = formOptions({
      defaultValues: { name: '' },
      validators: [
        {
          run: ({ createOutput }) => createOutput({ name: 'Tony' }),
          triggers: ['server'],
        },
        { run: () => 'Rejected', triggers: ['server'] },
      ],
    })

    const callback = vi.fn(() => undefined)
    const result = await createServerSubmit(options, { onSubmit: callback })({
      value: { name: 'Tony' },
    })
    expect(callback).not.toHaveBeenCalled()
    expect(result).toMatchObject({ success: false })
    expect(result).not.toHaveProperty('validatorOutputs')
    const [first] = result['~tanstackForm'].validationResults
    expect(first).toStrictEqual({
      source: 0,
      result: { self: null, subfields: null },
    })
  })
})
