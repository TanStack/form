import { formOptions } from '@tanstack/form-core'
import { expect, it, vi } from 'vitest'
import { createNextActions } from '../../../src'

const options = formOptions({
  defaultValues: { name: '', password: '' },
  validators: [
    {
      triggers: ['server'],
      run: ({ value, createOutput }) =>
        value.name ? createOutput(value.name.trim()) : 'Required',
    },
  ],
})

it('exposes only submit without a decoder', async () => {
  const actions = createNextActions(options, {
    onSubmit: ({ validatorOutputs, createOutput }) =>
      createOutput(validatorOutputs[0]),
  })
  expect(Object.keys(actions)).toEqual(['submit'])
  const result = await actions.submit({ name: ' Ada ', password: 'secret' })
  expect(result).toMatchObject({ success: true, data: 'Ada' })
  expect(result.values).toBeUndefined()
})

it('decodes and restores safe values only for native submissions', async () => {
  const { submit, action } = createNextActions(options, {
    decode: async (data) => ({
      name: String(data.get('name')),
      password: String(data.get('password')),
    }),
    getValuesToRestore: ({ name }) => ({ name, password: '' }),
    onSubmit: ({ value, createOutput }) => createOutput(value.password.length),
  })
  const previous = await submit({ name: 'Ada', password: 'secret' })
  expect(previous).toMatchObject({ success: true, data: 6 })
  expect(previous.values).toBeUndefined()

  const data = new FormData()
  data.set('name', 'Grace')
  data.set('password', 'private')
  const result = await action(previous, data)
  expect(result).toMatchObject({
    success: true,
    data: 7,
    values: { name: 'Grace', password: '' },
  })
  expect(JSON.stringify(result)).not.toContain('private')
})

it('runs server validation before submitting decoded values', async () => {
  const onSubmit = vi.fn(() => undefined)
  const { action } = createNextActions(options, {
    decode: () => ({ name: '', password: '' }),
    getValuesToRestore: () => undefined,
    onSubmit,
  })
  const result = await action(undefined, new FormData())
  expect(result.success).toBe(false)
  expect(onSubmit).not.toHaveBeenCalled()
})

it('forwards decoder rejections', async () => {
  const error = new Error('Invalid form data')
  const { action } = createNextActions(options, {
    decode: async () => {
      throw error
    },
    getValuesToRestore: () => undefined,
    onSubmit: () => undefined,
  })
  await expect(action(undefined, new FormData())).rejects.toBe(error)
})
