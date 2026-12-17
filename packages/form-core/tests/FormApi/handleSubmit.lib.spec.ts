import { describe, expect, it, vi } from 'vitest'
import { InternalFormApi } from '../../src/FormApi/FormApi.lib'

describe('form submission errors', () => {
  it('applies form and field errors added to a submission error map', async () => {
    const onSubmitInvalid = vi.fn()
    const form = new InternalFormApi({
      defaultValues: { name: '' },
      onSubmit: ({ createErrorMap }) => {
        const errors = createErrorMap({ form: 'Initial submit error' })
        errors.form = ['Submission failed']
        errors.addFieldError('name', 'Name is required')
        return errors
      },
      onSubmitInvalid,
    })
    const field = form._getOrCreateFieldApi({ name: 'name' })
    field._register()

    const result = await form.handleSubmit()

    expect(result).toEqual([
      expect.objectContaining({
        form: [{ message: 'Submission failed' }],
        fields: { name: [{ message: 'Name is required' }] },
      }),
    ])
    expect(form.state.errors).toEqual([{ message: 'Submission failed' }])
    expect(field.errors).toEqual([{ message: 'Name is required' }])
    expect(form.state.isSubmitSuccessful).toBe(false)
    expect(onSubmitInvalid).toHaveBeenCalledWith(
      expect.objectContaining({
        value: { name: '' },
        formApi: form,
        reason: 'validation',
        source: 'onSubmit',
      }),
    )
  })

  it('clears previous submission errors and succeeds when the returned map is empty', async () => {
    const onSubmitInvalid = vi.fn()
    let shouldReject = true
    const form = new InternalFormApi({
      defaultValues: { name: '' },
      onSubmit: ({ createErrorMap }) => {
        const errors = createErrorMap()
        if (shouldReject) errors.addFieldError('name', 'Name is required')
        return errors
      },
      onSubmitInvalid,
    })
    const field = form._getOrCreateFieldApi({ name: 'name' })
    field._register()

    await form.handleSubmit()
    expect(field.errors).toEqual([{ message: 'Name is required' }])
    expect(form.state.isSubmitSuccessful).toBe(false)
    expect(onSubmitInvalid).toHaveBeenCalledOnce()
    onSubmitInvalid.mockClear()

    shouldReject = false
    expect(field.errors).toEqual([{ message: 'Name is required' }])

    const result = await form.handleSubmit()

    expect(result).toEqual([])
    expect(field.errors).toEqual([])
    expect(form.state).toMatchObject({
      errors: [],
      isValid: true,
      isSubmitSuccessful: true,
    })
    expect(onSubmitInvalid).not.toHaveBeenCalled()
  })
})

describe('resetting around a submission', () => {
  it('keeps the success of a submission whose onSubmit resets the form', async () => {
    const form = new InternalFormApi({
      defaultValues: { title: '' },
      onSubmit: async ({ value, formApi }) => {
        await Promise.resolve()
        formApi.reset(value)
      },
    })
    form.setFieldValue('title', 'Saved')

    await form.handleSubmit()

    expect(form.defaultValues).toEqual({ title: 'Saved' })
    expect(form.state.isDirty).toBe(false)
    expect(form.state.isSubmitting).toBe(false)
    expect(form.state.isSubmitSuccessful).toBe(true)
  })

  it('restores a value after a failed submission and keeps its error', async () => {
    const form = new InternalFormApi({
      defaultValues: { email: '', password: '' },
      onSubmit: ({ createErrorMap }) =>
        createErrorMap({ fields: { password: 'Wrong password' } }),
      onSubmitInvalid: ({ formApi }) => {
        formApi.resetField('password', { keepErrors: true })
      },
    })
    const password = form._getOrCreateFieldApi({ name: 'password' })
    password._register()
    form.setFieldValue('email', 'tony@stark.dev')
    form.setFieldValue('password', 'hunter2')

    await form.handleSubmit()

    expect(form.state.values).toEqual({ email: 'tony@stark.dev', password: '' })
    expect(password.errors).toEqual([{ message: 'Wrong password' }])
  })

  it('restores every value after a failed submission and keeps the errors', async () => {
    const form = new InternalFormApi({
      defaultValues: { code: '' },
      onSubmit: ({ createValidationError }) =>
        createValidationError('Invalid code'),
      onSubmitInvalid: ({ formApi }) => {
        formApi.reset(undefined, { keepErrors: true })
      },
    })
    form.setFieldValue('code', '123456')

    await form.handleSubmit()

    expect(form.state.values).toEqual({ code: '' })
    expect(form.state.errors).toEqual([{ message: 'Invalid code' }])
    expect(form.state.submissionAttempts).toBe(1)
  })

  it('cancels a submission still in validation when reset keeps the errors', async () => {
    const onSubmit = vi.fn()
    const form = new InternalFormApi({
      defaultValues: { code: '' },
      validators: [
        {
          triggers: [],
          run: async () => {
            await Promise.resolve()
            return undefined
          },
        },
      ],
      onSubmit,
    })

    const submission = form.handleSubmit()
    form.reset(undefined, { keepErrors: true })
    await submission

    expect(onSubmit).not.toHaveBeenCalled()
  })
})
