import { describe, expect, it, vi } from 'vitest'
import { z } from 'zod'
import { InternalFormApi } from '../../src/FormApi/FormApi.lib'
import { InternalFormGroupApi } from '../../src/FormGroupApi/FormGroupApi.lib'
import { promiseWithResolvers } from '../test-utils'

describe('form - submission handling', () => {
  describe('handleSubmit', () => {
    it('returns form validator errors and skips onSubmit', async () => {
      const onSubmit = vi.fn()
      const onSubmitInvalid = vi.fn()
      const form = new InternalFormApi({
        defaultValues: { name: '' },
        validators: [
          {
            run: () => ({ message: 'Submit error' }),
            triggers: [],
          },
        ],
        onSubmit,
        onSubmitInvalid,
      })

      const result = await form.handleSubmit()

      expect(result).toEqual([{ message: 'Submit error' }])
      expect(form.state.errors).toEqual([{ message: 'Submit error' }])
      expect(onSubmit).not.toHaveBeenCalled()
      expect(onSubmitInvalid).toHaveBeenCalledWith(
        expect.objectContaining({
          value: { name: '' },
          formApi: form,
          reason: 'validation',
          source: 'validators',
        }),
      )
    })

    it('submits successfully when a validator returns an empty error map', async () => {
      const onSubmit = vi.fn()
      const onSubmitInvalid = vi.fn()
      const form = new InternalFormApi({
        defaultValues: { name: '' },
        validators: [
          {
            run: () => ({ fields: {} }),
            triggers: [],
          },
        ],
        onSubmit,
        onSubmitInvalid,
      })

      const result = await form.handleSubmit()

      expect(result).toEqual([])
      expect(onSubmit).toHaveBeenCalledOnce()
      expect(onSubmitInvalid).not.toHaveBeenCalled()
      expect(form.state.isSubmitSuccessful).toBe(true)
    })

    it('returns field validator errors once and skips onSubmit', async () => {
      const onSubmit = vi.fn()
      const fieldValidatorFn = vi
        .fn()
        .mockImplementation(() => ({ message: 'Name is required' }))
      const form = new InternalFormApi({
        defaultValues: { name: '' },
        onSubmit,
      })
      const field = form._getOrCreateFieldApi({
        name: 'name',
        validators: [
          {
            run: fieldValidatorFn,
            triggers: [],
          },
        ],
      })

      const result = await form.handleSubmit()

      expect(result).toEqual([{ message: 'Name is required' }])
      expect(field.state.meta.errors).toEqual([{ message: 'Name is required' }])
      expect(fieldValidatorFn).toHaveBeenCalledOnce()
      expect(onSubmit).not.toHaveBeenCalled()
    })

    it('allows submit to continue when field validators pass', async () => {
      const onSubmit = vi.fn()
      const fieldValidatorFn = vi.fn(() => null)
      const form = new InternalFormApi({
        defaultValues: { name: '' },
        onSubmit,
      })
      form._getOrCreateFieldApi({
        name: 'name',
        validators: [
          {
            run: fieldValidatorFn,
            triggers: [],
          },
        ],
      })

      const result = await form.handleSubmit()

      expect(result).toEqual([])
      expect(fieldValidatorFn).toHaveBeenCalledOnce()
      expect(onSubmit).toHaveBeenCalledOnce()
    })

    it('returns validation errors created during onSubmit', async () => {
      const onSubmitInvalid = vi.fn()
      const form = new InternalFormApi({
        defaultValues: { name: '' },
        onSubmit: ({ createValidationError }) => {
          return createValidationError('Submission failed')
        },
        onSubmitInvalid,
      })

      const result = await form.handleSubmit()

      expect(result).toEqual([
        expect.objectContaining({ message: 'Submission failed' }),
      ])
      expect(form.state.errors).toEqual([
        expect.objectContaining({ message: 'Submission failed' }),
      ])
      expect(onSubmitInvalid).toHaveBeenCalledWith(
        expect.objectContaining({
          value: { name: '' },
          formApi: form,
          reason: 'validation',
          source: 'onSubmit',
        }),
      )
    })

    it('awaits onSubmitInvalid before finishing an invalid submission', async () => {
      let finishInvalidSubmit!: () => void
      const form = new InternalFormApi({
        defaultValues: { name: '' },
        validators: [
          {
            run: () => 'Submit error',
            triggers: [],
          },
        ],
        onSubmitInvalid: () =>
          new Promise<void>((resolve) => {
            finishInvalidSubmit = resolve
          }),
      })

      const submitPromise = form.handleSubmit()
      await vi.waitFor(() => {
        expect(finishInvalidSubmit).toBeTypeOf('function')
      })

      expect(form.state.isSubmitting).toBe(true)
      expect(form.state.isSubmitSuccessful).toBe(false)

      finishInvalidSubmit()
      await expect(submitPromise).resolves.toEqual([
        { message: 'Submit error' },
      ])
      expect(form.state.isSubmitting).toBe(false)
    })

    it('cleans up when onSubmitInvalid rejects', async () => {
      const error = new Error('Invalid submit handler failed')
      const form = new InternalFormApi({
        defaultValues: { name: '' },
        validators: [
          {
            run: () => 'Submit error',
            triggers: [],
          },
        ],
        onSubmitInvalid: () => Promise.reject(error),
      })

      await expect(form.handleSubmit()).rejects.toBe(error)

      expect(form.state.isSubmitting).toBe(false)
      expect(form.state.isSubmitSuccessful).toBe(false)
    })

    it('returns parsed Standard Schema issues created during onSubmit', async () => {
      const schema = z.object({
        name: z.string().min(1, 'Name is required'),
      })
      const form = new InternalFormApi({
        defaultValues: { name: '' },
        onSubmit: ({ parseWithSchema }) => {
          const result = parseWithSchema(schema)

          if (!result.success) {
            return result.errors
          }

          return null
        },
      })
      const field = form._getOrCreateFieldApi({ name: 'name' })

      const result = await form.handleSubmit()

      expect(result).toEqual([
        expect.objectContaining({
          form: [],
          fields: {
            name: [expect.objectContaining({ message: 'Name is required' })],
          },
        }),
      ])
      expect(form.state.errors).toEqual([])
      expect(field.errors).toEqual([
        expect.objectContaining({ message: 'Name is required' }),
      ])

      form.setFieldValue('name', 'Tony', { causeValidation: false })
      await form.handleSubmit()

      expect(form.state.errors).toEqual([])
      expect(field.errors).toEqual([])
    })

    it('sets canSubmit to false while submitting', async () => {
      let finishSubmit!: () => void
      const form = new InternalFormApi({
        defaultValues: { name: '' },
        onSubmit: () =>
          new Promise<void>((resolve) => {
            finishSubmit = resolve
          }),
      })

      const submitPromise = form.handleSubmit()
      await vi.waitFor(() => {
        expect(finishSubmit).toBeTypeOf('function')
      })

      expect(form.state.canSubmit).toBe(false)

      finishSubmit()
      await submitPromise

      expect(form.state.canSubmit).toBe(true)
    })

    it('ignores field validator results after reset during submit', async () => {
      let finishValidator!: () => void
      const onSubmit = vi.fn()
      const form = new InternalFormApi({
        defaultValues: { name: '' },
        onSubmit,
      })
      form._getOrCreateFieldApi({
        name: 'name',
        validators: [
          {
            run: () =>
              new Promise<null>((resolve) => {
                finishValidator = () => resolve(null)
              }),
            triggers: [],
          },
        ],
      })

      const submitPromise = form.handleSubmit()
      await vi.waitFor(() => {
        expect(finishValidator).toBeTypeOf('function')
      })

      form.reset({ name: 'reset value' }, { updateDefaultValues: false })
      finishValidator()
      const result = await submitPromise

      expect(result).toEqual([])
      expect(onSubmit).not.toHaveBeenCalled()
      expect(form.state.values).toEqual({ name: 'reset value' })
      expect(form.state.errors).toEqual([])
      expect(form.state.isSubmitting).toBe(false)
      expect(form.state.submissionAttempts).toBe(0)
    })

    it('ignores form validator results after reset during submit', async () => {
      let finishValidator!: () => void
      const onSubmit = vi.fn()
      const form = new InternalFormApi({
        defaultValues: { name: '' },
        validators: [
          {
            run: () =>
              new Promise<null>((resolve) => {
                finishValidator = () => resolve(null)
              }),
            triggers: [],
          },
        ],
        onSubmit,
      })

      const submitPromise = form.handleSubmit()
      await vi.waitFor(() => {
        expect(finishValidator).toBeTypeOf('function')
      })

      form.reset({ name: 'reset value' }, { updateDefaultValues: false })
      finishValidator()
      const result = await submitPromise

      expect(result).toEqual([])
      expect(onSubmit).not.toHaveBeenCalled()
      expect(form.state.values).toEqual({ name: 'reset value' })
      expect(form.state.errors).toEqual([])
      expect(form.state.isSubmitting).toBe(false)
      expect(form.state.submissionAttempts).toBe(0)
    })

    it('rejects a field exception and clears submission state', async () => {
      const error = new Error('Field validator failed')
      const onSubmit = vi.fn()
      const onSubmitInvalid = vi.fn()
      const form = new InternalFormApi({
        defaultValues: { name: '' },
        onSubmit,
        onSubmitInvalid,
      })
      form._getOrCreateFieldApi({
        name: 'name',
        validators: [
          {
            run: () => {
              throw error
            },
            triggers: [],
          },
        ],
      })

      await expect(form.handleSubmit()).rejects.toMatchObject({
        errors: [error],
      })
      expect(onSubmit).not.toHaveBeenCalled()
      expect(onSubmitInvalid).toHaveBeenCalledWith(
        expect.objectContaining({
          reason: 'exception',
          source: 'validators',
          error: expect.objectContaining({ errors: [error] }),
        }),
      )
      expect(form.state.isSubmitting).toBe(false)
      expect(form.state.isSubmitSuccessful).toBe(false)
      expect(form.state.isValidating).toBe(false)
    })

    it('observes deferred field failures while sibling validation settles', async () => {
      const error = new Error('Deferred field failure')
      const failed = promiseWithResolvers<never>()
      const sibling = promiseWithResolvers<null>()
      const onSubmit = vi.fn()
      const onSubmitInvalid = vi.fn()
      const form = new InternalFormApi({
        defaultValues: { first: '', second: '' },
        onSubmit,
        onSubmitInvalid,
      })
      form._getOrCreateFieldApi({
        name: 'first',
        validators: [{ triggers: [], run: () => failed.promise }],
      })
      form._getOrCreateFieldApi({
        name: 'second',
        validators: [{ triggers: [], run: () => sibling.promise }],
      })
      const submit = form.handleSubmit()
      const rejection = expect(submit).rejects.toMatchObject({
        errors: [error],
      })
      failed.reject(error)
      await expect
        .poll(() => form.getFieldMeta('first')?.isValidating)
        .toBe(false)
      expect(form.state.isSubmitting).toBe(true)
      expect(form.state.isValidating).toBe(true)
      sibling.resolve(null)
      await rejection
      expect(form.state.isSubmitting).toBe(false)
      expect(form.state.isSubmitSuccessful).toBe(false)
      expect(form.state.isValidating).toBe(false)
      expect(onSubmit).not.toHaveBeenCalled()
      expect(onSubmitInvalid).toHaveBeenCalledWith(
        expect.objectContaining({
          reason: 'exception',
          source: 'validators',
          error: expect.objectContaining({ errors: [error] }),
        }),
      )
    })

    it('observes rejected onSubmit errors after reset without changing reset state', async () => {
      const pending = promiseWithResolvers()
      const error = new Error('Late submit failure')
      const onSubmit = vi.fn(() => pending.promise)
      const form = new InternalFormApi({
        defaultValues: { name: '' },
        onSubmit,
      })

      const submitPromise = form.handleSubmit()
      await vi.waitFor(() => {
        expect(onSubmit).toHaveBeenCalled()
      })

      form.reset({ name: 'reset value' }, { updateDefaultValues: false })
      pending.reject(error)
      await expect(submitPromise).rejects.toBe(error)

      expect(form.state.values).toEqual({ name: 'reset value' })
      expect(form.state.isSubmitting).toBe(false)
      expect(form.state.submissionAttempts).toBe(0)
    })

    it('reports an onSubmit exception and rejects after submission cleanup', async () => {
      const error = new Error('Submit failed')
      const onSubmitInvalid = vi.fn()
      const form = new InternalFormApi({
        defaultValues: { name: '' },
        onSubmit: () => Promise.reject(error),
        onSubmitInvalid,
      })

      await expect(form.handleSubmit()).rejects.toBe(error)

      expect(onSubmitInvalid).toHaveBeenCalledWith(
        expect.objectContaining({
          value: { name: '' },
          formApi: form,
          reason: 'exception',
          source: 'onSubmit',
          error,
        }),
      )
      expect(form.state.isSubmitting).toBe(false)
      expect(form.state.isSubmitSuccessful).toBe(false)
    })

    it('preserves schema output when later non-schema validators run', async () => {
      const onSubmit = vi.fn()
      const schema = z
        .object({
          name: z.string(),
        })
        .transform(({ name }) => ({ nameLength: name.length }))
      const form = new InternalFormApi({
        defaultValues: { name: 'test' },
        validators: [
          {
            run: schema,
            triggers: [],
          },
          {
            run: () => null,
            triggers: [],
          },
        ],
        onSubmit,
      })

      await form.handleSubmit()

      expect(onSubmit).toHaveBeenCalledWith(
        expect.objectContaining({
          value: { name: 'test' },
          validatorOutputs: [{ nameLength: 4 }, undefined],
        }),
      )
    })

    it('clears prior schema output when a dynamic submit predicate skips the validator', async () => {
      let shouldSkipOnSubmit = false
      const onSubmit = vi.fn()
      const form = new InternalFormApi({
        defaultValues: { name: 'test' },
        validators: [
          {
            run: z.object({ name: z.string() }),
            skipOnSubmit: () => shouldSkipOnSubmit,
            triggers: [],
          },
        ],
        onSubmit,
      })

      await form.handleSubmit()
      expect(onSubmit).toHaveBeenLastCalledWith(
        expect.objectContaining({ validatorOutputs: [{ name: 'test' }] }),
      )

      shouldSkipOnSubmit = true
      await form.handleSubmit()

      expect(onSubmit).toHaveBeenLastCalledWith(
        expect.objectContaining({ validatorOutputs: [undefined] }),
      )
    })

    it('skips bailIfInvalid form validators when field validators fail first', async () => {
      const formValidatorFn = vi
        .fn()
        .mockImplementation(() => ({ message: 'Should not run' }))
      const form = new InternalFormApi({
        defaultValues: { name: '' },
        validators: [
          {
            bailIfInvalid: true,
            run: formValidatorFn,
            triggers: [],
          },
        ],
      })
      form._getOrCreateFieldApi({
        name: 'name',
        validators: [
          {
            run: () => ({ message: 'Field error' }),
            triggers: [],
          },
        ],
      })

      const result = await form.handleSubmit()

      expect(result).toEqual([{ message: 'Field error' }])
      expect(formValidatorFn).not.toHaveBeenCalled()
    })

    it('skips validators with bailIfInvalid on submit when errors exist', async () => {
      const thirdValidatorFn = vi
        .fn()
        .mockImplementation(() => ({ message: 'Should not run' }))
      const form = new InternalFormApi({
        defaultValues: { name: '' },
        validators: [
          {
            run: () => ({ message: 'First error' }),
            triggers: [],
          },
          {
            bailIfInvalid: true,
            run: thirdValidatorFn,
            triggers: [],
          },
        ],
      })
      await form.handleSubmit()
      expect(form.state.errors).toEqual([{ message: 'First error' }])
      expect(thirdValidatorFn).not.toHaveBeenCalled()
    })

    it('continues unflagged submit validators after an actual bail skip', async () => {
      const secondValidatorFn = vi
        .fn()
        .mockImplementation(() => ({ message: 'Should not run' }))
      const thirdValidatorFn = vi
        .fn()
        .mockImplementation(() => ({ message: 'Unflagged error' }))
      const form = new InternalFormApi({
        defaultValues: { name: '' },
        validators: [
          {
            run: () => ({ message: 'First error' }),
            triggers: [],
          },
          {
            bailIfInvalid: true,
            run: secondValidatorFn,
            triggers: [],
          },
          {
            run: thirdValidatorFn,
            triggers: [],
          },
        ],
      })
      await form.handleSubmit()
      expect(form.state.errors).toEqual([
        { message: 'First error' },
        { message: 'Unflagged error' },
      ])
      expect(secondValidatorFn).not.toHaveBeenCalled()
      expect(thirdValidatorFn).toHaveBeenCalledOnce()
    })

    it('skips validators with skipOnSubmit: true', async () => {
      const validatorFn = vi
        .fn()
        .mockImplementation(() => ({ message: 'Should not run' }))
      const form = new InternalFormApi({
        defaultValues: { name: '' },
        validators: [
          {
            skipOnSubmit: true,
            run: validatorFn,
            triggers: ['change'],
          },
        ],
      })
      await form.handleSubmit()
      expect(form.state.errors).toEqual([])
      expect(validatorFn).not.toHaveBeenCalled()
    })

    it('runs validators with skipOnSubmit: false on submit', async () => {
      const validatorFn = vi
        .fn()
        .mockImplementation(() => ({ message: 'Submit error' }))
      const form = new InternalFormApi({
        defaultValues: { name: '' },
        validators: [
          {
            skipOnSubmit: false,
            run: validatorFn,
            triggers: [],
          },
        ],
      })
      await form.handleSubmit()
      expect(form.state.errors).toEqual([{ message: 'Submit error' }])
      expect(validatorFn).toHaveBeenCalled()
    })

    it('runs validators with skipOnSubmit: true on their triggers', async () => {
      const validatorFn = vi
        .fn()
        .mockImplementation(() => ({ message: 'Change error' }))
      const form = new InternalFormApi({
        defaultValues: { name: '' },
        validators: [
          {
            skipOnSubmit: true,
            run: validatorFn,
            triggers: ['change'],
          },
        ],
      })
      await form.validate('change')
      // skipOnSubmit only affects submit, not the configured triggers
      expect(form.state.errors).toEqual([{ message: 'Change error' }])
      expect(validatorFn).toHaveBeenCalled()
    })

    it('skips validators with skipOnSubmit: true and no triggers on submit', async () => {
      const validatorFn = vi
        .fn()
        .mockImplementation(() => ({ message: 'Should not run' }))
      const form = new InternalFormApi({
        defaultValues: { name: '' },
        validators: [
          {
            skipOnSubmit: true,
            run: validatorFn,
            triggers: [],
          },
        ],
      })
      await form.handleSubmit()
      expect(form.state.errors).toEqual([])
      expect(validatorFn).not.toHaveBeenCalled()
    })

    it('evaluates skipOnSubmit against the current form values', async () => {
      const validatorFn = vi
        .fn()
        .mockImplementation(() => ({ message: 'Conditional submit error' }))
      const form = new InternalFormApi({
        defaultValues: { name: '' },
        validators: [
          {
            skipOnSubmit: ({ formApi }) => formApi.state.values.name !== '',
            run: validatorFn,
            triggers: [],
          },
        ],
      })
      await form.handleSubmit()
      expect(form.state.errors).toEqual([
        { message: 'Conditional submit error' },
      ])
      expect(validatorFn).toHaveBeenCalledOnce()

      form.setFieldValue('name', 'Tony')
      await form.handleSubmit()

      expect(form.state.errors).toEqual([])
      expect(validatorFn).toHaveBeenCalledOnce()
    })

    it('starts a distinct attempt for every handleSubmit call', async () => {
      let resolveValidator!: () => void
      const validatorPromise = new Promise<void>((resolve) => {
        resolveValidator = resolve
      })

      const form = new InternalFormApi({
        defaultValues: { name: '' },
        validators: [
          {
            run: async () => {
              await validatorPromise
              return null
            },
            triggers: [],
          },
        ],
      })

      const firstSubmitPromise = form.handleSubmit()

      await vi.waitFor(() => {
        expect(form.state.isSubmitting).toBe(true)
      })

      // Second handleSubmit call while first is still pending
      const secondSubmitPromise = form.handleSubmit()

      expect(firstSubmitPromise).not.toBe(secondSubmitPromise)

      resolveValidator()

      await firstSubmitPromise
      await secondSubmitPromise

      expect(form.state.isSubmitting).toBe(false)
    })

    it('clears previous field errors when onSubmit returns new field-specific errors', async () => {
      let doErrorA = true

      const form = new InternalFormApi({
        defaultValues: { fieldA: '', fieldB: '' },
        onSubmit: ({ createErrorMap }) => {
          if (doErrorA) {
            return createErrorMap({
              fields: {
                fieldA: { message: 'Field A error' },
              },
            })
          }
          return createErrorMap({
            fields: {
              fieldB: { message: 'Field B error' },
            },
          })
        },
      })

      const fieldA = form._getOrCreateFieldApi({
        name: 'fieldA',
      })
      const fieldB = form._getOrCreateFieldApi({
        name: 'fieldB',
      })

      // First submission - error at fieldA
      await form.handleSubmit()
      expect(fieldA.state.meta.errors).toEqual([{ message: 'Field A error' }])
      expect(fieldB.state.meta.errors).toEqual([])

      doErrorA = false

      // Second submission - error at fieldB, fieldA error should be cleared
      await form.handleSubmit()
      expect(fieldA.state.meta.errors).toEqual([])
      expect(fieldB.state.meta.errors).toEqual([{ message: 'Field B error' }])
    })

    it('routes submit field errors through boundaries', async () => {
      const form = new InternalFormApi({
        defaultValues: { range: { to: '' } },
        onSubmit: ({ createErrorMap }) =>
          createErrorMap({
            fields: {
              'range.to': { message: 'Submit end date error' },
            },
          }),
      })
      const rangeField = form._getOrCreateFieldApi({
        name: 'range',
        errorBoundary: true,
      })

      await form.handleSubmit()

      expect(rangeField.errors).toEqual([{ message: 'Submit end date error' }])
      expect(form._tryGetFieldApi('range.to')).toBeNull()
    })

    it('clears field errors when onSubmit no longer returns errors', async () => {
      let doError = true

      const form = new InternalFormApi({
        defaultValues: { fieldA: '' },
        onSubmit: ({ createErrorMap }) => {
          if (doError) {
            return createErrorMap({
              fields: {
                fieldA: { message: 'Field A error' },
              },
            })
          }
          return null
        },
      })

      const fieldA = form._getOrCreateFieldApi({
        name: 'fieldA',
      })

      // First submission - error at fieldA
      await form.handleSubmit()
      expect(fieldA.state.meta.errors).toEqual([{ message: 'Field A error' }])

      doError = false

      // Second submission - error at fieldB, fieldA error should be cleared
      await form.handleSubmit()
      expect(fieldA.state.meta.errors).toEqual([])
    })

    it('preserves submit errors for formApi writes and skips external edits', async () => {
      const form = new InternalFormApi({
        defaultValues: { a: '0', b: '0', p: '1', r: ['x'], o: { k: '1' } },
        onSubmit: async ({ formApi, createErrorMap }) => {
          formApi.setFieldValue('a', '')
          formApi.setFieldValue('b', '')
          await Promise.resolve().then(() => Promise.resolve())
          formApi.resetField('p')
          formApi.removeFieldValue('r', 0)
          formApi.setFieldValue('o.k', '9')
          form.setFieldValue('b', '5')
          return createErrorMap({
            fields: { a: 'A', b: 'B', p: 'P', r: 'R', o: 'O' },
          })
        },
      })
      form.setFieldValue('p', '9')
      await form.handleSubmit()
      const got = ['a', 'p', 'r', 'o', 'b'].map(
        (k) => form.getFieldMeta(k)?.errors[0]?.message,
      )
      expect(got).toEqual(['A', 'P', 'R', 'O', undefined])
    })

    it('preserves group submit errors when onSubmit mutates fields', async () => {
      const form = new InternalFormApi({
        defaultValues: { d: { c: '0', e: 'a' } },
      })
      const group = new InternalFormGroupApi({
        form,
        name: 'd',
        onSubmit: ({ formApi, createValidationError }) => {
          formApi.setFieldValue('d.c', '')
          form.setFieldValue('d.e', 'b')
          return createValidationError({ fields: { c: 'W', e: 'E' } })
        },
      })
      await group.handleSubmit()
      expect(form.getFieldMeta('d.c')?.errors).toEqual([{ message: 'W' }])
      expect(form.getFieldMeta('d.e')?.errors).toEqual([])
    })

    it('preserves parent errors when callback writes create or grow containers', async () => {
      const form = new InternalFormApi<{
        r: Array<string>
        rExt: Array<string>
        u?: { k?: string; other?: string }
        uExt?: { k?: string; other?: string }
        n: { k?: string } | null
      }>({
        defaultValues: {
          r: ['x'],
          rExt: ['x'],
          n: null,
        },
        onSubmit: async ({ formApi, createErrorMap }) => {
          formApi.setFieldValue('r[1]', 'y')
          formApi.setFieldValue('u.k', '1')
          formApi.setFieldValue('n.k', '2')
          await Promise.resolve()
          form.setFieldValue('rExt[0]', 'ext')
          formApi.setFieldValue('rExt[1]', 'y')
          form.setFieldValue('uExt.other', 'ext')
          formApi.setFieldValue('uExt.k', '1')
          return createErrorMap({
            fields: {
              r: 'R',
              u: 'U',
              n: 'N',
              rExt: 'RExt',
              'rExt[1]': 'RExt1',
              uExt: 'UExt',
              'uExt.k': 'UExtK',
            },
          })
        },
      })

      await form.handleSubmit()

      expect(form.getFieldMeta('r')?.errors).toEqual([{ message: 'R' }])
      expect(form.getFieldMeta('u')?.errors).toEqual([{ message: 'U' }])
      expect(form.getFieldMeta('n')?.errors).toEqual([{ message: 'N' }])
      expect(form.getFieldMeta('rExt')?.errors).toEqual([])
      expect(form.getFieldMeta('rExt[1]')?.errors).toEqual([
        { message: 'RExt1' },
      ])
      expect(form.getFieldMeta('uExt')?.errors).toEqual([])
      expect(form.getFieldMeta('uExt.k')?.errors).toEqual([
        { message: 'UExtK' },
      ])
    })

    it('does not adopt external edits on no-op array mutator calls', async () => {
      const form = new InternalFormApi({
        defaultValues: {
          a: ['x', 'y'],
          b: ['x', 'y'],
          c: ['x', 'y'],
          d: ['x', 'y'],
        },
        onSubmit: async ({ formApi, createErrorMap }) => {
          await Promise.resolve()
          formApi.swapFieldValues('a', 0, 0)
          formApi.moveFieldValue('b', 1, 1)
          formApi.filterFieldValues('c', () => true)
          formApi.swapFieldValues('d', 0, 1)
          return createErrorMap({
            fields: { a: 'A', b: 'B', c: 'C', d: 'D' },
          })
        },
      })

      const submitPromise = form.handleSubmit()
      form.setFieldValue('a', ['ext'])
      form.setFieldValue('b', ['ext', 'z'])
      form.setFieldValue('c', ['ext'])
      await submitPromise

      expect(form.getFieldMeta('a')?.errors).toEqual([])
      expect(form.getFieldMeta('b')?.errors).toEqual([])
      expect(form.getFieldMeta('c')?.errors).toEqual([])
      expect(form.getFieldMeta('d')?.errors).toEqual([{ message: 'D' }])
    })

    it('does not adopt external edits on no-op mutators in group submissions', async () => {
      const form = new InternalFormApi({
        defaultValues: {
          g: {
            a: ['x', 'y'],
            b: ['x', 'y'],
            c: ['x', 'y'],
          },
        },
      })
      const group = new InternalFormGroupApi({
        form,
        name: 'g',
        onSubmit: async ({ formApi, createValidationError }) => {
          await Promise.resolve()
          formApi.swapFieldValues('g.a', 0, 0)
          formApi.moveFieldValue('g.b', 0, 0)
          formApi.moveFieldValue('g.c', 0, 1)
          return createValidationError({
            fields: { a: 'A', b: 'B', c: 'C' },
          })
        },
      })

      const submitPromise = group.handleSubmit()
      form.setFieldValue('g.a', ['ext'])
      form.setFieldValue('g.b', ['ext'])
      await submitPromise

      expect(form.getFieldMeta('g.a')?.errors).toEqual([])
      expect(form.getFieldMeta('g.b')?.errors).toEqual([])
      expect(form.getFieldMeta('g.c')?.errors).toEqual([{ message: 'C' }])
    })

    it('preserves numeric array index when prefix is non-empty without adopting external siblings', async () => {
      const form = new InternalFormApi({
        defaultValues: {
          r: ['x'] as Array<string>,
          u: undefined as Array<string> | undefined,
        },
        onSubmit: async ({ formApi, createErrorMap }) => {
          formApi.setFieldValue('r[0]', 'x')
          formApi.setFieldValue('u[2]', 'z')
          await Promise.resolve()
          formApi.setFieldValue('r[3]', 'y')
          return createErrorMap({
            fields: {
              r: 'R',
              'r[1]': 'R1',
              'r[3]': 'R3',
              u: 'U',
              'u[2]': 'U2',
            },
          })
        },
      })

      const submitPromise = form.handleSubmit()
      form.setFieldValue('r', ['x', 'y', 'ext'])
      await submitPromise

      expect(form.getFieldMeta('r')?.errors ?? []).toEqual([])
      expect(form.getFieldMeta('r[1]')?.errors ?? []).toEqual([])
      expect(form.getFieldMeta('r[3]')?.errors).toEqual([{ message: 'R3' }])
      expect(form.getFieldMeta('u')?.errors).toEqual([{ message: 'U' }])
      expect(form.getFieldMeta('u[2]')?.errors).toEqual([{ message: 'U2' }])
    })

    it('tracks dynamic group path after external swapFieldValues during group submit', async () => {
      const form = new InternalFormApi({
        defaultValues: {
          rows: [{ name: 'a' }, { name: 'b' }],
        },
      })
      const group = new InternalFormGroupApi({
        form,
        name: 'rows[0]',
        onSubmit: async ({ formApi, createValidationError }) => {
          await Promise.resolve()
          formApi.setFieldValue('rows[1].name', 'updated')
          return createValidationError({
            fields: {
              name: 'Bad name',
            },
          })
        },
      })

      const submitPromise = group.handleSubmit()
      form.swapFieldValues('rows', 0, 1)
      await submitPromise

      expect(form.getFieldMeta('rows[0].name')?.errors ?? []).toEqual([])
      expect(form.getFieldMeta('rows[1].name')?.errors).toEqual([
        { message: 'Bad name' },
      ])
    })

    it('preserves parent errors for sparse callback-mutated arrays', async () => {
      const r = new Array<string | undefined>(2)
      r[1] = 'x'
      const rExt = new Array<string | undefined>(2)
      rExt[1] = 'x'
      const form = new InternalFormApi({
        defaultValues: { r, rExt },
        onSubmit: async ({ formApi, createErrorMap }) => {
          formApi.setFieldValue('r[1]', 'y')
          await Promise.resolve()
          formApi.setFieldValue('rExt[1]', 'y')
          return createErrorMap({
            fields: { r: 'R', rExt: 'RExt', 'rExt[1]': 'RExt1' },
          })
        },
      })
      const submitPromise = form.handleSubmit()
      form.setFieldValue('rExt[0]', 'ext')
      await submitPromise
      expect(form.getFieldMeta('r')?.errors).toEqual([{ message: 'R' }])
      expect(form.getFieldMeta('rExt')?.errors ?? []).toEqual([])
      expect(form.getFieldMeta('rExt[1]')?.errors).toEqual([
        { message: 'RExt1' },
      ])
    })

    it('ignores external group edits when ancestor array mutator removes only a sibling', async () => {
      const form = new InternalFormApi({
        defaultValues: {
          rows: [
            { name: 'a', note: '1' },
            { name: 'b', note: '2' },
          ],
        },
      })
      const group = new InternalFormGroupApi({
        form,
        name: 'rows[0]',
        onSubmit: async ({ formApi, createValidationError }) => {
          await Promise.resolve()
          formApi.removeFieldValue('rows', 1)
          return createValidationError({
            fields: {
              name: 'Bad name',
              note: 'Bad note',
            },
          })
        },
      })
      const submitPromise = group.handleSubmit()
      form.setFieldValue('rows[0].name', 'ext')
      await submitPromise
      expect(form.getFieldMeta('rows[0].name')?.errors ?? []).toEqual([])
      expect(form.getFieldMeta('rows[0].note')?.errors).toEqual([
        { message: 'Bad note' },
      ])
    })

    it('does not route a removed group submission error to the replacement row', async () => {
      const form = new InternalFormApi({
        defaultValues: {
          rows: [{ name: 'submitted' }, { name: 'replacement' }],
        },
      })
      const group = new InternalFormGroupApi({
        form,
        name: 'rows[0]',
        onSubmit: ({ formApi, createValidationError }) => {
          formApi.removeFieldValue('rows', 0)
          return createValidationError({
            fields: { name: 'Removed row error' },
          })
        },
      })

      await group.handleSubmit()

      expect(form.state.values.rows).toEqual([{ name: 'replacement' }])
      expect(form.getFieldMeta('rows[0].name')?.errors ?? []).toEqual([])
    })

    it('keeps isSubmitting true when a reset abort listener starts a new submission', async () => {
      const firstGate = promiseWithResolvers<void>()
      const secondGate = promiseWithResolvers<void>()
      let submissions = 0
      const form = new InternalFormApi({
        defaultValues: { rows: [{ name: 'a' }] },
      })
      const group = new InternalFormGroupApi({
        form,
        name: 'rows[0]',
        onSubmit: async ({ signal }) => {
          submissions += 1
          if (submissions === 1) {
            signal.addEventListener('abort', () => {
              void group.handleSubmit()
            })
            await firstGate.promise
            return undefined
          }
          await secondGate.promise
          return undefined
        },
      })

      const firstSubmit = group.handleSubmit()
      await vi.waitFor(() => expect(submissions).toBe(1))
      group.reset()
      await vi.waitFor(() => expect(submissions).toBe(2))
      expect(group.state.isSubmitting).toBe(true)

      firstGate.resolve()
      await firstSubmit
      expect(group.state.isSubmitting).toBe(true)

      secondGate.resolve()
      await vi.waitFor(() => expect(group.state.isSubmitting).toBe(false))
    })

    it('keeps isSubmitting true when a group node change abort listener starts a new submission', async () => {
      const firstGate = promiseWithResolvers<void>()
      const secondGate = promiseWithResolvers<void>()
      let submissions = 0
      const form = new InternalFormApi({
        defaultValues: { rows: [{ name: 'a' }, { name: 'b' }] },
      })
      const group = new InternalFormGroupApi({
        form,
        name: 'rows[0]',
        onSubmit: async ({ signal }) => {
          submissions += 1
          if (submissions === 1) {
            signal.addEventListener('abort', () => {
              void group.handleSubmit()
            })
            await firstGate.promise
            return undefined
          }
          await secondGate.promise
          return undefined
        },
      })

      const firstSubmit = group.handleSubmit()
      await vi.waitFor(() => expect(submissions).toBe(1))
      form.removeFieldValue('rows', 0)
      await vi.waitFor(() => expect(submissions).toBe(2))
      expect(group.state.isSubmitting).toBe(true)

      firstGate.resolve()
      await firstSubmit
      expect(group.state.isSubmitting).toBe(true)

      secondGate.resolve()
      await vi.waitFor(() => expect(group.state.isSubmitting).toBe(false))
    })

    it('tracks moving group after ancestor removeFieldValue without adopting external edits', async () => {
      const form = new InternalFormApi({
        defaultValues: {
          rows: [{ name: 'a' }, { name: 'b' }],
        },
      })
      const group = new InternalFormGroupApi({
        form,
        name: 'rows[1]',
        onSubmit: async ({ formApi, createValidationError }) => {
          await Promise.resolve()
          formApi.removeFieldValue('rows', 0)
          return createValidationError({
            fields: {
              name: 'Bad name',
            },
          })
        },
      })
      const submitPromise = group.handleSubmit()
      form.setFieldValue('rows[1].name', 'ext')
      await submitPromise
      expect(group.name).toBe('rows[0]')
      expect(form.getFieldMeta('rows[0].name')?.errors ?? []).toEqual([])

      const form2 = new InternalFormApi({
        defaultValues: {
          rows: [{ name: 'a' }, { name: 'b' }],
        },
      })
      const group2 = new InternalFormGroupApi({
        form: form2,
        name: 'rows[1]',
        onSubmit: ({ formApi, createValidationError }) => {
          formApi.removeFieldValue('rows', 0)
          formApi.setFieldValue('rows[0].name', 'updated')
          return createValidationError({
            fields: {
              name: 'Bad name',
            },
          })
        },
      })
      await group2.handleSubmit()
      expect(group2.name).toBe('rows[0]')
      expect(form2.getFieldMeta('rows[0].name')?.errors).toEqual([
        { message: 'Bad name' },
      ])
    })
  })
})
