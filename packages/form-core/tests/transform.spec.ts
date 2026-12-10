import { expect, it } from 'vitest'
import { FieldApi, FormApi, mergeAndUpdate, mergeForm } from '../src'
import type { AnyFormState } from '../src'

it('transform option does not invalidate state for the field', () => {
  const state: Partial<AnyFormState> = {
    errorMap: {
      onChange: {
        fields: {
          age: 'Age is required',
        },
      },
    },
  }

  const form = new FormApi({
    defaultValues: {
      age: 0,
    },
  })

  form.mount()

  const ageField = new FieldApi({
    form,
    name: 'age',
  })

  ageField.mount()

  expect(ageField.state.meta.isValid).toBe(true)

  mergeAndUpdate(form, (f) => mergeForm(f, state))

  expect(ageField.state.meta.isValid).toBe(false)
})

it('preserves File and Blob instances when running an identity transform', () => {
  const file = new File(['payload'], 'attachment.txt', { type: 'text/plain' })
  const blob = new Blob(['binary'], { type: 'application/octet-stream' })

  const form = new FormApi({
    defaultValues: {
      attachment: file,
      blob,
      nested: {
        attachments: [file],
      },
    },
  })

  mergeAndUpdate(form, (f) => f)

  expect(form.state.values.attachment).toBe(file)
  expect(form.state.values.attachment).toBeInstanceOf(File)
  expect(form.state.values.attachment.name).toBe('attachment.txt')
  expect(form.state.values.attachment.size).toBe(file.size)
  expect(form.state.values.blob).toBe(blob)
  expect(form.state.values.blob).toBeInstanceOf(Blob)
  expect(form.state.values.nested.attachments[0]).toBe(file)
})

it('preserves File and Blob instances when running an error-only mergeForm transform', () => {
  const file = new File(['payload'], 'attachment.txt', { type: 'text/plain' })
  const blob = new Blob(['binary'], { type: 'application/octet-stream' })

  const form = new FormApi({
    defaultValues: {
      attachment: file,
      attachments: [file],
      blob,
    },
  })

  const state: Partial<AnyFormState> = {
    errorMap: {
      onServer: {
        form: 'Server error',
        fields: {},
      },
    },
  }

  mergeAndUpdate(form, (f) => mergeForm(f, state))

  expect(form.state.values.attachment).toBe(file)
  expect(form.state.values.attachment).toBeInstanceOf(File)
  expect(form.state.values.attachments[0]).toBe(file)
  expect(form.state.values.blob).toBe(blob)
  expect(form.state.values.blob).toBeInstanceOf(Blob)
})
