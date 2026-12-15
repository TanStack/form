import { describe, expect, it, onTestFinished, vi } from 'vitest'
import { z } from 'zod'
import { InternalFormApi } from '../src/FormApi/FormApi.lib'
import { createServerSubmit, formOptions } from '../src'
import { promiseWithResolvers } from './test-utils'
import type { ServerSubmitResult } from '../src'

function expectSubmissionData<T>(result: ServerSubmitResult<T, unknown>) {
  if (!result.success) throw new Error('Expected success')
  return result.data
}
function expectSubmissionFailure(result: ServerSubmitResult<unknown, unknown>) {
  expect(result.success).toBe(false)
  return result
}

describe('server validation', () => {
  it('restores the saved name on success and the submitted name on failure', async () => {
    const submit = createServerSubmit(
      { defaultValues: { name: '' } },
      {
        onSubmit: async ({ value, createOutput, createValidationError }) => {
          if (value.name === 'admin') return createValidationError('Reserved')
          return createOutput({ id: 1, displayName: 'Tony Smith' })
        },
        restoreValues: (ctx) =>
          ctx.success ? { name: ctx.data.displayName } : ctx.value,
      },
    )

    const saved = await submit({ value: { name: 'tony' }, restore: true })
    expect(saved.values).toEqual({ name: 'Tony Smith' })
    const rejected = await submit({ value: { name: 'admin' }, restore: true })
    expect(rejected.values).toEqual({ name: 'admin' })
  })

  it('restores submitted values only on failure with onError', async () => {
    const submit = createServerSubmit(
      { defaultValues: { name: '' } },
      {
        restoreValues: 'onError',
        onSubmit: ({ value, createValidationError }) =>
          value.name ? undefined : createValidationError('Required'),
      },
    )
    const invalid = { name: '' }
    expect(await submit({ value: invalid })).not.toHaveProperty('values')
    expect(await submit({ value: invalid, restore: true })).toMatchObject({
      success: false,
      values: invalid,
    })
    const success = await submit({ value: { name: 'Tony' }, restore: true })
    expect(success.success).toBe(true)
    expect(success.values).toBeUndefined()
  })

  it('filters invalid values before restoration and can omit the snapshot on success', async () => {
    const options = formOptions({
      defaultValues: { username: '', password: '' },
      validators: [
        {
          triggers: ['server'],
          run: ({ value }) =>
            value.username === 'admin' ? 'Reserved' : undefined,
        },
      ],
    })
    const onSubmit = vi.fn(() => undefined)
    const filtered = vi.fn()
    const submit = createServerSubmit(options, {
      restoreValues: ({ value, success }) => {
        filtered()
        return success ? undefined : { username: value.username, password: '' }
      },
      onSubmit,
    })
    const value = { username: 'admin', password: 'secret' }
    expect(await submit({ value, restore: false })).not.toHaveProperty('values')
    expect(filtered).not.toHaveBeenCalled()
    const failure = await submit({ value, restore: true })
    expect(failure.success).toBe(false)
    expect(failure.values).toEqual({ username: 'admin', password: '' })
    expect(onSubmit).not.toHaveBeenCalled()
    const success = await submit({
      value: { ...value, username: 'tony' },
      restore: true,
    })
    expect(success.success).toBe(true)
    expect(success.values).toBeUndefined()
    expect(filtered).toHaveBeenCalledTimes(2)
  })

  it("forwards each call's extra arguments after server validation", async () => {
    const options = formOptions({
      defaultValues: { name: '' },
      validators: [
        {
          triggers: ['server'],
          run: z.object({ name: z.string().trim().min(1) }),
        },
      ],
    })
    const save = vi.fn()
    const submit = createServerSubmit(options, {
      onSubmit: (
        { validatorOutputs },
        id: number,
        intent: 'draft' | 'publish',
      ) => {
        save(id, validatorOutputs[0].name, intent)
      },
    })

    await submit({ value: { name: '' } }, 1, 'publish')
    expect(save).not.toHaveBeenCalled()
    await submit({ value: { name: ' Tony ' } }, 2, 'draft')
    await submit({ value: { name: ' Sam ' } }, 3, 'publish')
    expect(save.mock.calls).toEqual([
      [2, 'Tony', 'draft'],
      [3, 'Sam', 'publish'],
    ])
  })

  it('runs validators explicitly configured for server validation only', async () => {
    const changeValidator = vi.fn(() => 'Change error')
    const serverValidator = vi.fn(() => 'Server error')
    const options = formOptions({
      defaultValues: { name: '' },
      validators: [
        {
          run: changeValidator,
          triggers: ['change'],
        },
        {
          run: serverValidator,
          triggers: ['server'],
        },
      ],
    })

    expectSubmissionFailure(
      await createServerSubmit(options, { onSubmit: () => undefined })({
        value: { name: '' },
      }),
    )

    expect(changeValidator).not.toHaveBeenCalled()
    expect(serverValidator).toHaveBeenCalledOnce()
  })

  it('propagates server-trigger selection failures', async () => {
    const error = new Error('Pipeline failed')
    const options = formOptions({
      defaultValues: { name: '' },
      validators: [
        {
          run: () => null,
          get triggers(): ['server'] {
            throw error
          },
        },
        {
          run: () => null,
          triggers: ['server'],
        },
      ],
    })

    await expect(
      createServerSubmit(options, { onSubmit: () => undefined })({
        value: { name: '' },
      }),
    ).rejects.toBe(error)
  })

  it('waits for earlier pending validation before aggregating a thrown failure', async () => {
    const error = new Error('Validator failed')
    const pending = promiseWithResolvers<null>()
    onTestFinished(() => pending.resolve(null))
    const options = formOptions({
      defaultValues: { name: '' },
      validators: [
        {
          run: () => pending.promise,
          triggers: ['server'],
        },
        {
          run: () => {
            throw error
          },
          triggers: ['server'],
        },
      ],
    })

    const validation = createServerSubmit(options, {
      onSubmit: () => undefined,
    })({ value: { name: '' } })
    const rejection = expect(validation).rejects.toMatchObject({
      errors: [error],
    })
    pending.resolve(null)
    await rejection
  })

  it('propagates deferred validator failures before running a waiting bail validator', async () => {
    const error = new Error('Deferred validation failed')
    const pending = promiseWithResolvers<null>()
    const afterFailure = vi.fn(() => null)
    const options = formOptions({
      defaultValues: { name: '' },
      validators: [
        { run: () => pending.promise, triggers: ['server'] },
        { run: afterFailure, triggers: ['server'], bailIfInvalid: true },
      ],
    })
    const validation = createServerSubmit(options, {
      onSubmit: () => undefined,
    })({ value: { name: '' } })
    const rejection = expect(validation).rejects.toMatchObject({
      errors: [error],
    })

    pending.reject(error)
    await rejection

    expect(afterFailure).not.toHaveBeenCalled()
  })

  it('runs server-only validators during client submit by default', async () => {
    const serverValidator = vi.fn(() => 'Server error')
    const form = new InternalFormApi(
      formOptions({
        defaultValues: { name: '' },
        validators: [
          {
            run: serverValidator,
            triggers: ['server'],
          },
        ],
      }),
    )

    form.setFieldValue('name', 'Tony')
    await expect(form.validate('change')).resolves.toEqual([])
    await expect(form.validate('blur')).resolves.toEqual([])
    expect(serverValidator).not.toHaveBeenCalled()
    await expect(form.handleSubmit()).resolves.toEqual([
      { message: 'Server error' },
    ])
    expect(serverValidator).toHaveBeenCalledOnce()
  })

  it('skips server-only validators during client submit when skipOnSubmit is true', async () => {
    const validator = vi.fn(() => 'Submit error')
    const form = new InternalFormApi(
      formOptions({
        defaultValues: { name: '' },
        validators: [
          {
            run: validator,
            triggers: ['server'],
            skipOnSubmit: true,
          },
        ],
      }),
    )

    await expect(form.handleSubmit()).resolves.toEqual([])
    expect(validator).not.toHaveBeenCalled()
  })

  it('runs mixed server and client trigger validators in both contexts', async () => {
    const calls: Array<{ event: string; hasFormApi: boolean }> = []
    const validator = vi.fn(({ event, formApi }) => {
      calls.push({ event, hasFormApi: formApi !== undefined })
      return `${event} error`
    })
    const options = formOptions({
      defaultValues: { name: '' },
      validators: [
        {
          run: validator,
          triggers: ['server', 'change'],
        },
      ],
    })

    expectSubmissionFailure(
      await createServerSubmit(options, { onSubmit: () => undefined })({
        value: { name: '' },
      }),
    )

    const form = new InternalFormApi(options)
    await expect(form.validate('change')).resolves.toEqual([
      { message: 'change error' },
    ])

    expect(calls).toEqual([
      { event: 'server', hasFormApi: false },
      { event: 'change', hasFormApi: true },
    ])
  })

  it('passes the original input without running client hooks', async () => {
    const listener = vi.fn()
    const onSubmit = vi.fn()
    const options = formOptions({
      defaultValues: { name: 'Default', optional: 'Default' } as {
        name: string
        optional?: string
      },
      listeners: [{ triggers: ['submit'], run: listener }],
      onSubmit,
    })
    const values = { name: 'Tony' }
    const submit = createServerSubmit(options, {
      onSubmit: (ctx) => {
        expect(ctx.value).toBe(values)
        expect(ctx.value).not.toHaveProperty('optional')
        expect(ctx.validatorOutputs).toEqual([])
        expect(ctx).not.toHaveProperty('signal')
        expect(ctx).not.toHaveProperty('meta')
        expect(ctx).not.toHaveProperty('formApi')
      },
    })
    const result = await submit({ value: values })
    expect(result).toMatchObject({ success: true, data: undefined })
    expect(result).not.toHaveProperty('values')
    expect((await submit({ value: values, restore: true })).values).toEqual(
      values,
    )
    expect(listener).not.toHaveBeenCalled()
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('returns values and schema outputs when server validation succeeds', async () => {
    const options = formOptions({
      defaultValues: { name: '' },
      validators: [
        {
          run: z
            .object({
              name: z.string(),
            })
            .transform(({ name }) => ({ nameLength: name.length })),
          triggers: ['server'],
        },
      ],
    })

    const validation = await createServerSubmit(options, {
      onSubmit: ({ value, validatorOutputs, createOutput }) =>
        createOutput({ values: value, validatorOutputs }),
    })({ value: { name: 'Tony' } })
    const result = expectSubmissionData(validation)

    expect(result.values).toEqual({ name: 'Tony' })
    expect(result.validatorOutputs).toEqual([{ nameLength: 4 }])
  })

  it('aligns server schema outputs with all validator slots', async () => {
    const options = formOptions({
      defaultValues: { name: '' },
      validators: [
        {
          run: z.object({ name: z.string() }),
          triggers: ['change'],
        },
        {
          run: () => null,
          triggers: ['server'],
        },
        {
          run: z
            .object({ name: z.string() })
            .transform(({ name }) => ({ nameLength: name.length })),
          triggers: ['server'],
        },
      ],
    })

    const result = expectSubmissionData(
      await createServerSubmit(options, {
        onSubmit: ({ value, validatorOutputs, createOutput }) =>
          createOutput({ values: value, validatorOutputs }),
      })({ value: { name: 'Tony' } }),
    )

    expect(result.validatorOutputs).toEqual([
      undefined,
      undefined,
      { nameLength: 4 },
    ])
  })

  it('aligns outputs with the complete validator list when asynchronous validators finish out of order', async () => {
    const first = promiseWithResolvers<string>()
    const last = promiseWithResolvers<string>()
    const options = formOptions({
      defaultValues: { name: '' },
      validators: [
        { run: () => null, triggers: ['change'] },
        {
          run: async ({ createOutput }) => createOutput(await first.promise),
          triggers: ['server'],
        },
        { run: () => null, triggers: ['server'] },
        {
          run: async ({ createOutput }) => createOutput(await last.promise),
          triggers: ['server'],
        },
        { run: () => null, triggers: ['blur'] },
      ],
    })
    const validation = createServerSubmit(options, {
      onSubmit: ({ value, validatorOutputs, createOutput }) =>
        createOutput({ values: value, validatorOutputs }),
    })({ value: { name: 'Tony' } })

    last.resolve('Last validator output')
    await last.promise
    first.resolve('First validator output')
    const result = expectSubmissionData(await validation)

    expect(result.validatorOutputs).toEqual([
      undefined,
      'First validator output',
      undefined,
      'Last validator output',
      undefined,
    ])
  })

  it('orders synchronous and deferred server results by their original indexes', async () => {
    const first = promiseWithResolvers<string>()
    const last = promiseWithResolvers<string>()
    const options = formOptions({
      defaultValues: { name: '' },
      validators: [
        { run: () => null, triggers: ['change'] },
        { run: () => first.promise, triggers: ['server'] },
        {
          run: ({ createOutput }) => createOutput(undefined),
          triggers: ['server'],
        },
        { run: () => last.promise, triggers: ['server'] },
      ],
    })
    const validation = createServerSubmit(options, {
      onSubmit: () => undefined,
    })({ value: { name: '' } })

    last.resolve('Last validator error')
    await last.promise
    first.resolve('First validator error')
    const serverState = expectSubmissionFailure(await validation)

    expect(serverState['~tanstackForm'].validationResults).toMatchObject([
      { source: 1 },
      { source: 2 },
      { source: 3 },
    ])
  })

  it('omits a bail-skipped result, collects later results, and keeps the original indexes', async () => {
    const pending = promiseWithResolvers<{ fields: { name: string } }>()
    const skipped = vi.fn(() => null)
    const options = formOptions({
      defaultValues: { name: '' },
      validators: [
        { run: () => null, triggers: ['change'] },
        { run: () => pending.promise, triggers: ['server'] },
        { run: skipped, triggers: ['server'], bailIfInvalid: true },
        {
          run: ({ createOutput }) => createOutput('After bail'),
          triggers: ['server'],
        },
      ],
    })
    const validation = createServerSubmit(options, {
      onSubmit: () => undefined,
    })({ value: { name: '' } })

    pending.resolve({ fields: { name: 'Required' } })
    const serverState = expectSubmissionFailure(await validation)

    expect(skipped).not.toHaveBeenCalled()
    expect(serverState['~tanstackForm'].validationResults).toMatchObject([
      { source: 1 },
      { source: 3 },
    ])
  })

  it('collects a synchronous output after a successful asynchronous bail wait', async () => {
    const pending = promiseWithResolvers<null>()
    const options = formOptions({
      defaultValues: { name: '' },
      validators: [
        { run: () => pending.promise, triggers: ['server'] },
        {
          run: ({ createOutput }) => createOutput('Validated'),
          triggers: ['server'],
          bailIfInvalid: true,
        },
      ],
    })
    const validation = createServerSubmit(options, {
      onSubmit: ({ value, validatorOutputs, createOutput }) =>
        createOutput({ values: value, validatorOutputs }),
    })({ value: { name: 'Tony' } })

    pending.resolve(null)
    const result = expectSubmissionData(await validation)

    expect(result.validatorOutputs).toEqual([undefined, 'Validated'])
  })

  it('returns a serializable server state when validation fails', async () => {
    const options = formOptions({
      defaultValues: { name: '' },
      validators: [
        {
          run: () => ({
            form: 'Form error',
            fields: {
              name: 'Name is required',
            },
          }),
          triggers: ['server'],
        },
      ],
    })

    const result = expectSubmissionFailure(
      await createServerSubmit(options, { onSubmit: () => undefined })({
        value: { name: '' },
      }),
    )

    expect(JSON.parse(JSON.stringify({ ...result }))).toEqual({
      success: false,
      '~tanstackForm': {
        validationResults: [
          {
            source: 0,
            result: {
              self: [{ message: 'Form error' }],
              subfields: { name: [{ message: 'Name is required' }] },
            },
          },
        ],
      },
    })
  })

  it('unwraps callback errors and distinguishes form maps from plain issues', async () => {
    const options = { defaultValues: { name: '' } }
    const submit = createServerSubmit(options, {
      onSubmit: ({ value, createErrorMap, createValidationError }) => {
        if (value.name === 'plain')
          return createValidationError({ message: 'Invalid', code: 42 })
        const errors = createErrorMap()
        if (value.name) errors.addFormError('Taken')
        return errors
      },
    })
    const plain = await submit({ value: { name: 'plain' } })
    expect(Object.getOwnPropertySymbols(plain)).toEqual([])
    expect(plain['~tanstackForm'].validationResults).toMatchObject([
      {
        source: 'onSubmit',
        result: { self: [{ message: 'Invalid', code: 42 }], subfields: null },
      },
    ])
    const map = await submit({ value: { name: 'map' } })
    expect(map['~tanstackForm'].validationResults[0]?.result).toEqual({
      self: [{ message: 'Taken' }],
      subfields: {},
    })

    const empty = await submit({ value: { name: '' } })
    expect(empty).toMatchObject({ success: true, data: undefined })
    expect(empty['~tanstackForm'].validationResults).toMatchObject([
      { source: 'onSubmit', result: { self: null, subfields: null } },
    ])
  })
  it('supports both schema parsing helpers and rejects unexpected exceptions', async () => {
    const schema = z.object({ name: z.string().min(1, 'Required') })
    const options = { defaultValues: { name: '' } }
    const submit = createServerSubmit(options, {
      onSubmit: async (ctx) => {
        let parsed
        if (ctx.value.name.length > 0) {
          parsed = await ctx.parseWithSchemaAsync(
            schema.refine(async () => false, 'Rejected'),
          )
        } else {
          parsed = ctx.parseWithSchema(schema)
        }
        return parsed.success ? undefined : parsed.errors
      },
    })
    expect(
      (await submit({ value: { name: '' } }))['~tanstackForm']
        .validationResults[0]?.result.subfields,
    ).toMatchObject({ name: [{ message: 'Required' }] })
    expect(
      (await submit({ value: { name: 'X' } }))['~tanstackForm']
        .validationResults[0]?.result.self,
    ).toMatchObject([{ message: 'Rejected' }])
    await expect(
      createServerSubmit(options, {
        onSubmit: () => {
          throw new Error('Unexpected')
        },
      })({ value: options.defaultValues }),
    ).rejects.toThrow('Unexpected')
  })
})
