import { describe, expect, it, vi } from 'vitest'
import { z } from 'zod'
import { FieldApi, FormApi } from '../src/index'
import { sleep } from './utils'

describe('field api', () => {
  it('should have an initial value', () => {
    const form = new FormApi({
      defaultValues: {
        name: 'test',
      },
    })

    form.mount()

    const field = new FieldApi({
      form,
      name: 'name',
    })

    field.mount()

    expect(field.getValue()).toBe('test')
  })

  it('should use field default value first', () => {
    const form = new FormApi({
      defaultValues: {
        name: 'test',
      },
    })
    form.mount()

    const field = new FieldApi({
      form,
      defaultValue: 'other',
      name: 'name',
    })

    field.mount()

    expect(field.getValue()).toBe('other')
  })

  it('should get default meta', () => {
    const form = new FormApi()

    form.mount()

    const field = new FieldApi({
      form,
      name: 'name',
    })

    field.mount()

    expect(field.getMeta()).toEqual({
      isTouched: false,
      isBlurred: false,
      isDefaultValue: true,
      isValidating: false,
      isPristine: true,
      isValid: true,
      isDirty: false,
      errors: [],
      errorMap: {},
      errorSourceMap: {},
      _arrayVersion: 0,
      _pendingValidationsCount: 0,
    })
  })

  it('should allow to set default meta', () => {
    const form = new FormApi()

    form.mount()

    const field = new FieldApi({
      form,
      name: 'name',
      defaultMeta: {
        isTouched: true,
        isBlurred: true,
        isDirty: true,
      },
    })

    field.mount()

    expect(field.getMeta()).toMatchObject({
      isTouched: true,
      isBlurred: true,
      isDirty: true,

      // derived meta data
      isValid: true,
      isValidating: false,
      errors: [],
      errorMap: {},
      errorSourceMap: {},
    })
  })

  it('should update the fields meta isDefaultValue with primitives', () => {
    const form = new FormApi({
      defaultValues: {
        name: 'test',
      },
    })
    form.mount()

    const field = new FieldApi({
      form: form,
      name: 'name',
      defaultValue: 'another-test',
    })
    field.mount()

    expect(field.getMeta().isDefaultValue).toBe(true)

    field.setValue('not-test')
    expect(field.getMeta().isDefaultValue).toBe(false)

    field.setValue('test')
    expect(field.getMeta().isDefaultValue).toBe(false)

    form.resetField('name')
    expect(field.getMeta().isDefaultValue).toBe(true)

    // checks the defaultValue provided to the field
    field.setValue('another-test')
    expect(field.getMeta().isDefaultValue).toBe(true)
  })

  it('should be false when value is undefined and a default value is specified in form-level only', () => {
    const form = new FormApi({
      defaultValues: {
        name: 'foo',
      },
    })
    form.mount()

    const field = new FieldApi({
      form,
      name: 'name',
    })
    field.mount()

    expect(field.getMeta().isDefaultValue).toBe(true)

    // Set to undefined - should be false because 'foo' is the default
    field.setValue(undefined as any)
    expect(field.getMeta().isDefaultValue).toBe(false)
  })

  it('should handle falsy values correctly in isDefaultValue', () => {
    const form = new FormApi({
      defaultValues: {
        count: 0,
        active: false,
        text: '',
      },
    })
    form.mount()

    const countField = new FieldApi({ form, name: 'count' })
    const activeField = new FieldApi({ form, name: 'active' })
    const textField = new FieldApi({ form, name: 'text' })
    countField.mount()
    activeField.mount()
    textField.mount()

    expect(countField.getMeta().isDefaultValue).toBe(true)
    expect(activeField.getMeta().isDefaultValue).toBe(true)
    expect(textField.getMeta().isDefaultValue).toBe(true)

    countField.setValue(1)
    expect(countField.getMeta().isDefaultValue).toBe(false)
    countField.setValue(0)
    expect(countField.getMeta().isDefaultValue).toBe(true)
  })

  it('should update the fields meta isDefaultValue with arrays - simple', () => {
    const form = new FormApi({
      defaultValues: {
        arr: ['', ''],
      },
    })
    form.mount()

    const field = new FieldApi({
      form: form,
      name: 'arr',
    })
    field.mount()

    expect(field.getMeta().isDefaultValue).toBe(true)

    field.setValue(['hello', 'goodbye'])
    expect(field.getMeta().isDefaultValue).toBe(false)

    field.setValue(['', ''])
    expect(field.getMeta().isDefaultValue).toBe(true)
  })

  it('should update the fields meta isDefaultValue with arrays - complex', () => {
    const defaultValues: [{ age: number; name?: string }, null | undefined] = [
      { age: 0 },
      undefined,
    ]
    const form = new FormApi({
      defaultValues: {
        arr: defaultValues,
      },
    })
    form.mount()

    const field = new FieldApi({
      form: form,
      name: 'arr',
    })

    field.mount()
    expect(field.getMeta().isDefaultValue).toBe(true)

    field.setValue([{ age: 0, name: '' }, null])
    expect(field.getMeta().isDefaultValue).toBe(false)

    field.setValue([{ age: 0 }, undefined])
    expect(field.getMeta().isDefaultValue).toBe(true)
  })

  it('should update the fields meta isDefaultValue with objects - simple', () => {
    const objectMetaForm = new FormApi({
      defaultValues: {
        obj: { firstName: 'John', lastName: 'Wick' },
      },
    })
    objectMetaForm.mount()

    const objectField = new FieldApi({
      form: objectMetaForm,
      name: 'obj',
    })
    objectField.mount()

    expect(objectField.getMeta().isDefaultValue).toBe(true)

    objectField.setValue({ firstName: 'John', lastName: 'Travolta' })
    expect(objectField.getMeta().isDefaultValue).toBe(false)

    objectField.setValue({ firstName: 'John', lastName: 'Wick' })
    expect(objectField.getMeta().isDefaultValue).toBe(true)
  })

  it('should update the fields meta isDefaultValue with objects - complex', () => {
    const defaultValues: { arr: [number, object]; test?: string } = {
      arr: [0, {}],
    }
    const form = new FormApi({
      defaultValues: {
        obj: defaultValues,
      },
    })
    form.mount()

    const field = new FieldApi({
      form: form,
      name: 'obj',
    })
    field.mount()

    expect(field.getMeta().isDefaultValue).toBe(true)

    field.setValue({
      arr: [1, {}],
      test: 'hi',
    })
    expect(field.getMeta().isDefaultValue).toBe(false)

    field.setValue({
      arr: [0, {}],
    })
    expect(field.getMeta().isDefaultValue).toBe(true)
  })

  it('should set isBlurred correctly', () => {
    const form = new FormApi({
      defaultValues: {
        firstName: '',
      },
    })
    form.mount()

    const field = new FieldApi({
      form,
      name: 'firstName',
    })
    field.mount()

    expect(field.getMeta().isBlurred).toBe(false)

    field.setValue('Bob')
    expect(field.getMeta().isBlurred).toBe(false)

    field.handleBlur()
    expect(field.getMeta().isBlurred).toBe(true)
  })

  it('should set isBlurred correctly for arrays', () => {
    const form = new FormApi({
      defaultValues: {
        firstNames: ['Bob'],
      },
    })
    form.mount()

    const field = new FieldApi({
      form,
      name: 'firstNames',
    })
    field.mount()

    expect(field.getMeta().isBlurred).toBe(false)

    field.pushValue('Bill')
    expect(field.getMeta().isBlurred).toBe(false)

    field.handleBlur()
    expect(field.getMeta().isBlurred).toBe(true)
  })

  it('should push an array value correctly', () => {
    const form = new FormApi({
      defaultValues: {
        names: ['one'],
      },
    })

    form.mount()

    const field = new FieldApi({
      form,
      name: 'names',
    })

    field.mount()

    field.pushValue('other')

    expect(field.getValue()).toStrictEqual(['one', 'other'])
  })

  it('should run onChange validation when pushing an array fields value', async () => {
    const form = new FormApi({
      defaultValues: {
        names: ['test'],
      },
    })

    form.mount()

    const field = new FieldApi({
      form,
      name: 'names',
      validators: {
        onChange: ({ value }) => {
          if (value.length < 3) {
            return 'At least 3 names are required'
          }
          return
        },
      },
    })

    field.mount()

    field.pushValue('other')

    expect(field.getMeta().isValid).toBe(false)
    expect(field.getMeta().errors).toStrictEqual([
      'At least 3 names are required',
    ])
  })

  it('should insert a value into an array value correctly', () => {
    const form = new FormApi({
      defaultValues: {
        names: ['one', 'two'],
      },
    })

    form.mount()

    const field = new FieldApi({
      form,
      name: 'names',
    })

    field.mount()

    field.insertValue(1, 'other')

    expect(field.getValue()).toStrictEqual(['one', 'other', 'two'])
  })

  it('should replace a value into an array correctly', () => {
    const form = new FormApi({
      defaultValues: {
        names: ['one', 'two', 'three'],
      },
    })

    form.mount()

    const field = new FieldApi({
      form,
      name: 'names',
    })

    field.mount()

    field.replaceValue(1, 'other')

    expect(field.getValue()).toStrictEqual(['one', 'other', 'three'])
  })

  it('should do nothing when replacing a value into an array at an index that does not exist', () => {
    const form = new FormApi({
      defaultValues: {
        names: ['one', 'two', 'three'],
      },
    })

    form.mount()

    const field = new FieldApi({
      form,
      name: 'names',
    })

    field.mount()

    field.replaceValue(10, 'other')

    expect(field.getValue()).toStrictEqual(['one', 'two', 'three'])
  })

  it('should run onChange validation when inserting an array fields value', () => {
    const form = new FormApi({
      defaultValues: {
        names: ['test'],
      },
    })
    form.mount()

    const field = new FieldApi({
      form,
      name: 'names',
      validators: {
        onChange: ({ value }) => {
          if (value.length < 3) {
            return 'At least 3 names are required'
          }
          return
        },
      },
      defaultMeta: {
        isTouched: true,
      },
    })
    field.mount()

    field.insertValue(1, 'other')

    expect(field.getMeta().isValid).toBe(false)
    expect(field.getMeta().errors).toStrictEqual([
      'At least 3 names are required',
    ])
  })

  it('should remove a value from an array value correctly', () => {
    const form = new FormApi({
      defaultValues: {
        names: ['one', 'two'],
      },
    })

    form.mount()

    const field = new FieldApi({
      form,
      name: 'names',
    })

    field.mount()

    field.removeValue(1)

    expect(field.getValue()).toStrictEqual(['one'])
  })

  it('should run onChange validation when removing an array fields value', async () => {
    const form = new FormApi({
      defaultValues: {
        names: ['test'],
      },
    })
    form.mount()

    const field = new FieldApi({
      form,
      name: 'names',
      validators: {
        onChange: ({ value }) => {
          if (value.length < 3) {
            return 'At least 3 names are required'
          }
          return
        },
      },
      defaultMeta: {
        isTouched: true,
      },
    })
    field.mount()

    await field.removeValue(0)

    expect(field.getMeta().isValid).toBe(false)
    expect(field.getMeta().errors).toStrictEqual([
      'At least 3 names are required',
    ])
  })

  it('should remove a subfield from an array field correctly', async () => {
    const form = new FormApi({
      defaultValues: {
        people: [] as Array<{ name: string }>,
      },
    })

    const field = new FieldApi({
      form,
      name: 'people',
    })

    const subFieldValidators = {
      onChange: ({ value }: { value: string }) =>
        value.length === 0 ? 'Required' : null,
    }

    const subField1 = new FieldApi({
      form: field.form,
      name: 'people[0].name',
      defaultValue: '',
      validators: subFieldValidators,
    })

    const subField2 = new FieldApi({
      form: field.form,
      name: 'people[1].name',
      defaultValue: 'hello',
      validators: subFieldValidators,
    })

    const subField3 = new FieldApi({
      form: field.form,
      name: 'people[2].name',
      defaultValue: '',
      validators: subFieldValidators,
    })

    const subField4 = new FieldApi({
      form: field.form,
      name: 'people[3].name',
      defaultValue: 'world',
      validators: subFieldValidators,
    })

    form.mount()
    field.mount()
    subField1.mount()
    subField2.mount()
    subField3.mount()
    subField4.mount()

    await form.handleSubmit()

    expect(subField1.state.meta.errorMap.onChange).toStrictEqual('Required')
    expect(subField2.state.meta.errorMap.onChange).toStrictEqual(undefined)
    expect(subField3.state.meta.errorMap.onChange).toStrictEqual('Required')
    expect(subField4.state.meta.errorMap.onChange).toStrictEqual(undefined)

    await field.removeValue(0 /* subField1 */)

    expect(subField1.state.value).toBe('hello')
    expect(subField1.state.meta.errorMap.onChange).toStrictEqual(undefined)
    expect(subField2.state.value).toBe('')
    expect(subField2.state.meta.errorMap.onChange).toStrictEqual('Required')
    expect(subField3.state.value).toBe('world')
    expect(subField3.state.meta.errorMap.onChange).toStrictEqual(undefined)
    expect(
      form.getFieldInfo('people[0].name').instance?.store.state.value,
    ).toBe('hello')
    expect(
      form.getFieldInfo('people[1].name').instance?.store.state.value,
    ).toBe('')
    expect(
      form.getFieldInfo('people[2].name').instance?.store.state.value,
    ).toBe('world')
  })

  it('should remove the last subfield from an array field correctly', async () => {
    const form = new FormApi({
      defaultValues: {
        people: [{ name: '' }],
      },
    })

    const field = new FieldApi({
      form,
      name: 'people',
    })

    const subFieldValidators = {
      onChange: ({ value }: { value: string }) =>
        value.length === 0 ? 'Required' : null,
    }

    const subField1 = new FieldApi({
      form: field.form,
      name: 'people[0].name',
      validators: subFieldValidators,
    })

    form.mount()
    field.mount()
    subField1.mount()

    await form.handleSubmit()

    expect(subField1.state.meta.errorMap.onChange).toStrictEqual('Required')

    await field.removeValue(0 /* subField1 */)

    expect(subField1.state.value).toBe(undefined)
    expect(subField1.state.meta.isValid).toBe(true)
    expect(subField1.state.meta.errorMap.onChange).toStrictEqual(undefined)

    expect(form.state.isFieldsValid).toBe(true)
    expect(form.state.canSubmit).toBe(true)
  })

  it('should swap a value from an array value correctly', () => {
    const form = new FormApi({
      defaultValues: {
        names: ['one', 'two'],
      },
    })

    form.mount()

    const field = new FieldApi({
      form,
      name: 'names',
    })

    field.mount()

    field.swapValues(0, 1)

    expect(field.getValue()).toStrictEqual(['two', 'one'])
  })

  it('should run onChange validation when swapping an array fields value', () => {
    const form = new FormApi({
      defaultValues: {
        names: ['test', 'test2'],
      },
    })
    form.mount()

    const field = new FieldApi({
      form,
      name: 'names',
      validators: {
        onChange: ({ value }) => {
          if (value.length < 3) {
            return 'At least 3 names are required'
          }
          return
        },
      },
      defaultMeta: {
        isTouched: true,
      },
    })
    field.mount()

    field.swapValues(0, 1)

    expect(field.getMeta().isValid).toBe(false)
    expect(field.getMeta().errors).toStrictEqual([
      'At least 3 names are required',
    ])
  })

  it('should move a value from an array value correctly', () => {
    const form = new FormApi({
      defaultValues: {
        names: ['one', 'two', 'three', 'four'],
      },
    })

    form.mount()

    const field = new FieldApi({
      form,
      name: 'names',
    })

    field.mount()

    field.moveValue(2, 0)

    expect(field.getValue()).toStrictEqual(['three', 'one', 'two', 'four'])
  })

  it('should run onChange validation when moving an array fields value', () => {
    const form = new FormApi({
      defaultValues: {
        names: ['test', 'test2'],
      },
    })
    form.mount()

    const field = new FieldApi({
      form,
      name: 'names',
      validators: {
        onChange: ({ value }) => {
          if (value.length < 3) {
            return 'At least 3 names are required'
          }
          return
        },
      },
      defaultMeta: {
        isTouched: true,
      },
    })
    field.mount()

    field.moveValue(0, 1)

    expect(field.getMeta().isValid).toBe(false)
    expect(field.getMeta().errors).toStrictEqual([
      'At least 3 names are required',
    ])
  })

  it('should add a field when the key is numeric but the parent is not an array', () => {
    const form = new FormApi({
      defaultValues: {
        items: {} as Record<number, { quantity: number }>,
      },
    })

    form.mount()

    const field = new FieldApi({
      form,
      name: 'items.2.quantity',
    })

    field.setValue(10)

    expect(form.state.values).toStrictEqual({
      items: {
        2: {
          quantity: 10,
        },
      },
    })
  })

  it('should not throw errors when no meta info is stored on a field and a form re-renders', async () => {
    const form = new FormApi({
      defaultValues: {
        name: 'test',
      },
    })

    form.mount()

    const field = new FieldApi({
      form,
      name: 'name',
    })

    field.mount()

    expect(() =>
      form.update({
        defaultValues: {
          name: 'other',
        },
      }),
    ).not.toThrow()
  })

  it('should run validation onChange', () => {
    const form = new FormApi({
      defaultValues: {
        name: 'test',
      },
    })

    form.mount()

    const field = new FieldApi({
      form,
      name: 'name',
      validators: {
        onChange: ({ value }) => {
          if (value === 'other') return 'Please enter a different value'
          return
        },
      },
    })

    field.mount()

    expect(field.getMeta().isValid).toBe(true)
    expect(field.getMeta().errors.length).toBe(0)

    field.setValue('other')

    expect(field.getMeta().isValid).toBe(false)
    expect(field.getMeta().errors).toContain('Please enter a different value')
    expect(field.getMeta().errorMap).toMatchObject({
      onChange: 'Please enter a different value',
    })

    field.setValue('nothing')

    expect(field.getMeta().isValid).toBe(true)
    expect(field.getMeta().errors.length).toBe(0)
  })

  it('should not toggle isValidating when there are no async validators', async () => {
    // Test for https://github.com/TanStack/form/issues/1130
    // Fields were re-rendering twice on each keystroke because isValidating
    // was being set to true then false even when there were no async validators
    vi.useFakeTimers()

    const form = new FormApi({
      defaultValues: {
        name: 'test',
      },
    })

    form.mount()

    const field = new FieldApi({
      form,
      name: 'name',
      // No async validators defined - only sync or none
    })

    const unsub = field.mount()

    // Track isValidating changes
    const isValidatingStates: boolean[] = []
    const storeunsub = field.store.subscribe(() => {
      isValidatingStates.push(field.getMeta().isValidating)
    }).unsubscribe

    // Initial state
    expect(field.getMeta().isValidating).toBe(false)

    // Trigger validation by changing value
    field.setValue('new value')
    await vi.runAllTimersAsync()

    // isValidating should never have been set to true since there are no async validators
    // This prevents unnecessary re-renders
    expect(isValidatingStates.every((state) => state === false)).toBe(true)
    expect(field.getMeta().isValidating).toBe(false)
    unsub()
    storeunsub()
  })

  it('should run async validation onChange', async () => {
    vi.useFakeTimers()

    const form = new FormApi({
      defaultValues: {
        name: 'test',
      },
    })

    form.mount()

    const field = new FieldApi({
      form,
      name: 'name',
      validators: {
        onChangeAsync: async ({ value }) => {
          await sleep(1000)
          if (value === 'other') return 'Please enter a different value'
          return
        },
      },
    })

    field.mount()

    expect(field.getMeta().isValid).toBe(true)
    expect(field.getMeta().errors.length).toBe(0)
    field.setValue('other')
    await vi.runAllTimersAsync()
    expect(field.getMeta().isValid).toBe(false)
    expect(field.getMeta().errors).toContain('Please enter a different value')
    expect(field.getMeta().errorMap).toMatchObject({
      onChange: 'Please enter a different value',
    })
  })

  it('should run async validation onChange with debounce', async () => {
    vi.useFakeTimers()
    const sleepMock = vi.fn().mockImplementation(sleep)

    const form = new FormApi({
      defaultValues: {
        name: 'test',
      },
    })

    form.mount()

    const field = new FieldApi({
      form,
      name: 'name',
      validators: {
        onChangeAsyncDebounceMs: 1000,
        onChangeAsync: async ({ value }) => {
          await sleepMock(1000)
          if (value === 'other') return 'Please enter a different value'
          return
        },
      },
    })

    field.mount()

    expect(field.getMeta().isValid).toBe(true)
    expect(field.getMeta().errors.length).toBe(0)
    field.setValue('other')
    field.setValue('other', {
      dontUpdateMeta: true,
    })
    await vi.runAllTimersAsync()
    // sleepMock will have been called 2 times without onChangeAsyncDebounceMs
    expect(sleepMock).toHaveBeenCalledTimes(1)
    expect(field.getMeta().isValid).toBe(false)
    expect(field.getMeta().errors).toContain('Please enter a different value')
    expect(field.getMeta().errorMap).toMatchObject({
      onChange: 'Please enter a different value',
    })
  })

  it('should run async validation onChange with asyncDebounceMs', async () => {
    vi.useFakeTimers()
    const sleepMock = vi.fn().mockImplementation(sleep)

    const form = new FormApi({
      defaultValues: {
        name: 'test',
      },
    })

    form.mount()

    const field = new FieldApi({
      form,
      name: 'name',
      asyncDebounceMs: 1000,
      validators: {
        onChangeAsync: async ({ value }) => {
          await sleepMock(1000)
          if (value === 'other') return 'Please enter a different value'
          return
        },
      },
    })

    field.mount()

    expect(field.getMeta().isValid).toBe(true)
    expect(field.getMeta().errors.length).toBe(0)
    field.setValue('other')
    field.setValue('other', {
      dontUpdateMeta: true,
    })
    await vi.runAllTimersAsync()
    // sleepMock will have been called 2 times without asyncDebounceMs
    expect(sleepMock).toHaveBeenCalledTimes(1)
    expect(field.getMeta().isValid).toBe(false)
    expect(field.getMeta().errors).toContain('Please enter a different value')
    expect(field.getMeta().errorMap).toMatchObject({
      onChange: 'Please enter a different value',
    })
  })

  it('should abort enqueued debounced async validation if sync validation fails in the meantime', async () => {
    vi.useFakeTimers()

    const mockOnChange = vi.fn().mockImplementation(({ value }) => {
      if (value.length < 3) {
        return 'First name must be at least 3 characters'
      }
      return
    })

    const mockOnChangeAsync = vi.fn().mockImplementation(async ({ value }) => {
      return value.includes('error') && 'No "error" allowed in first name'
    })

    const form = new FormApi({
      defaultValues: {
        name: 'test',
      },
    })

    form.mount()

    const field = new FieldApi({
      form,
      name: 'name',
      validators: {
        onChange: mockOnChange,
        onChangeAsyncDebounceMs: 500,
        onChangeAsync: mockOnChangeAsync,
      },
    })

    field.mount()

    field.setValue('123')
    expect(mockOnChange).toHaveBeenCalledTimes(1)
    expect(mockOnChangeAsync).toHaveBeenCalledTimes(0)
    expect(field.getMeta().isValid).toBe(true)
    expect(field.getMeta().errors).toStrictEqual([])

    // Change value while debounced async validation is enqueued
    field.setValue('12')
    expect(mockOnChange).toHaveBeenCalledTimes(2)
    expect(mockOnChangeAsync).toHaveBeenCalledTimes(0)

    // Async validation never got called because sync validation failed in the meantime and aborted the async
    expect(mockOnChangeAsync).toHaveBeenCalledTimes(0)
    expect(field.getMeta().isValid).toBe(false)
    expect(field.getMeta().errors).toStrictEqual([
      'First name must be at least 3 characters',
    ])
  })

  it("should not remove sync validation errors when async validation doesn't return an error", async () => {
    vi.useFakeTimers()

    const mockOnChange = vi.fn().mockImplementation(({ value }) => {
      if (value.length < 3) {
        return 'First name must be at least 3 characters'
      }
      return
    })

    const mockOnChangeAsync = vi.fn().mockImplementation(async ({ value }) => {
      await sleep(1000)
      return value.includes('error') && 'No "error" allowed in first name'
    })

    const form = new FormApi({
      defaultValues: {
        name: 'test',
      },
    })

    form.mount()

    const field = new FieldApi({
      form,
      name: 'name',
      validators: {
        onChange: mockOnChange,
        onChangeAsyncDebounceMs: 500,
        onChangeAsync: mockOnChangeAsync,
      },
    })

    field.mount()

    // Input a valid value, triggers both validations after debounce + sleep
    field.setValue('1234')
    expect(mockOnChange).toHaveBeenCalledTimes(1)
    expect(mockOnChangeAsync).toHaveBeenCalledTimes(0)
    await vi.runAllTimersAsync()
    expect(mockOnChangeAsync).toHaveBeenCalledTimes(1)
    expect(field.getMeta().isValid).toBe(true)
    expect(field.getMeta().errors).toStrictEqual([])

    // Input again a valid value
    field.setValue('123')
    expect(mockOnChange).toHaveBeenCalledTimes(2)
    expect(mockOnChangeAsync).toHaveBeenCalledTimes(1)
    expect(field.getMeta().isValid).toBe(true)
    expect(field.getMeta().errors).toStrictEqual([])

    // Wait the debounce time, async validation is called
    await vi.advanceTimersByTimeAsync(500)
    expect(mockOnChangeAsync).toHaveBeenCalledTimes(2)

    // Input an invalid value before async validation resolves
    field.setValue('12')
    expect(mockOnChange).toHaveBeenCalledTimes(3)
    expect(field.getMeta().isValid).toBe(false)
    expect(field.getMeta().errors).toStrictEqual([
      'First name must be at least 3 characters',
    ])

    // Wait for async validation to resolve
    await vi.runAllTimersAsync()
    expect(field.getMeta().isValid).toBe(false)
    expect(field.getMeta().errors).toStrictEqual([
      'First name must be at least 3 characters',
    ])
  })

  it('should settle a debounced async validation that a newer one replaced', async () => {
    vi.useFakeTimers()

    const form = new FormApi({
      defaultValues: {
        name: 'test',
      },
    })

    form.mount()

    const field = new FieldApi({
      form,
      name: 'name',
      validators: {
        onChangeAsyncDebounceMs: 500,
        onChangeAsync: async ({ value }) =>
          value === 'other' ? 'Please enter a different value' : undefined,
      },
    })

    field.mount()

    field.setValue('first', { dontValidate: true })
    let firstSettled = false
    void Promise.resolve(field.validate('change')).then(() => {
      firstSettled = true
    })

    await vi.advanceTimersByTimeAsync(100)
    field.setValue('other', { dontValidate: true })
    const second = field.validate('change')

    await vi.advanceTimersByTimeAsync(0)
    expect(field.getMeta().isValidating).toBe(true)

    await vi.runAllTimersAsync()
    await second

    expect(field.getMeta().errors).toStrictEqual([
      'Please enter a different value',
    ])
    expect(field.getMeta().isValidating).toBe(false)
    expect(firstSettled).toBe(true)
  })

  it('should settle a running async validation with the newer one that replaced it', async () => {
    vi.useFakeTimers()

    const form = new FormApi({
      defaultValues: {
        name: 'test',
      },
    })

    form.mount()

    const field = new FieldApi({
      form,
      name: 'name',
      validators: {
        onChangeAsyncDebounceMs: 500,
        onChangeAsync: async ({ value }) => {
          await sleep(1000)
          return value === 'other'
            ? 'Please enter a different value'
            : undefined
        },
      },
    })

    field.mount()

    field.setValue('first', { dontValidate: true })
    let firstSettled = false
    void Promise.resolve(field.validate('change')).then(() => {
      firstSettled = true
    })

    await vi.advanceTimersByTimeAsync(600)
    field.setValue('other', { dontValidate: true })
    const second = field.validate('change')

    await vi.advanceTimersByTimeAsync(0)
    expect(firstSettled).toBe(false)

    await vi.advanceTimersByTimeAsync(900)
    expect(firstSettled).toBe(false)

    await vi.runAllTimersAsync()
    await second
    expect(firstSettled).toBe(true)

    expect(field.getMeta().errors).toStrictEqual([
      'Please enter a different value',
    ])
    expect(field.getMeta().isValidating).toBe(false)
  })

  it('should not submit while a running async validation is replaced', async () => {
    vi.useFakeTimers()

    const onSubmit = vi.fn()
    const onSubmitInvalid = vi.fn()
    const form = new FormApi({
      defaultValues: {
        name: 'first',
      },
      onSubmit,
      onSubmitInvalid,
    })

    form.mount()

    const field = new FieldApi({
      form,
      name: 'name',
      validators: {
        onChangeAsync: async ({ value }) => {
          await sleep(value === 'other' ? 100 : 1000)
          return value === 'other'
            ? 'Please enter a different value'
            : undefined
        },
      },
    })

    field.mount()

    const submitted = form.handleSubmit()
    await vi.advanceTimersByTimeAsync(0)
    field.setValue('other')

    await vi.advanceTimersByTimeAsync(0)
    expect(onSubmit).not.toHaveBeenCalled()

    await vi.runAllTimersAsync()
    await submitted

    expect(onSubmit).not.toHaveBeenCalled()
    expect(onSubmitInvalid).toHaveBeenCalledTimes(1)
    expect(field.getMeta().errors).toStrictEqual([
      'Please enter a different value',
    ])
  })

  it('should not submit before the validation that replaced a pending one has run', async () => {
    vi.useFakeTimers()

    const onSubmit = vi.fn()
    const onSubmitInvalid = vi.fn()
    const form = new FormApi({
      defaultValues: {
        name: 'first',
      },
      onSubmit,
      onSubmitInvalid,
    })

    form.mount()

    const field = new FieldApi({
      form,
      name: 'name',
      validators: {
        onChangeAsyncDebounceMs: 500,
        onChangeAsync: async ({ value }) => {
          await sleep(100)
          return value === 'other'
            ? 'Please enter a different value'
            : undefined
        },
      },
    })

    field.mount()

    const submitted = form.handleSubmit()
    // Flush microtasks only, so the validation timer is set but has not fired
    for (let i = 0; i < 20; i++) await Promise.resolve()
    field.setValue('other')

    await vi.advanceTimersByTimeAsync(550)
    expect(onSubmit).not.toHaveBeenCalled()
    expect(form.state.isSubmitting).toBe(true)

    await vi.runAllTimersAsync()
    await submitted

    expect(onSubmit).not.toHaveBeenCalled()
    expect(onSubmitInvalid).toHaveBeenCalledTimes(1)
    expect(form.state.isSubmitting).toBe(false)
    expect(field.getMeta().errors).toStrictEqual([
      'Please enter a different value',
    ])
  })

  it('should not submit when the validation that replaced a pending one is itself replaced', async () => {
    vi.useFakeTimers()

    const onSubmit = vi.fn()
    const onSubmitInvalid = vi.fn()
    const form = new FormApi({
      defaultValues: {
        name: 'first',
      },
      onSubmit,
      onSubmitInvalid,
    })

    form.mount()

    const field = new FieldApi({
      form,
      name: 'name',
      validators: {
        onChangeAsyncDebounceMs: 500,
        onChangeAsync: async ({ value }) => {
          await sleep(100)
          return value === 'other'
            ? 'Please enter a different value'
            : undefined
        },
      },
    })

    field.mount()

    const submitted = form.handleSubmit()
    for (let i = 0; i < 20; i++) await Promise.resolve()
    field.setValue('second')

    await vi.advanceTimersByTimeAsync(550)
    field.setValue('other')

    await vi.advanceTimersByTimeAsync(200)
    expect(onSubmit).not.toHaveBeenCalled()

    await vi.runAllTimersAsync()
    await submitted

    expect(onSubmit).not.toHaveBeenCalled()
    expect(onSubmitInvalid).toHaveBeenCalledTimes(1)
  })

  it('should not count a validation from before an unmount after remounting', async () => {
    vi.useFakeTimers()

    const form = new FormApi({
      defaultValues: {
        name: 'test',
      },
    })

    form.mount()

    const field = new FieldApi({
      form,
      name: 'name',
      validators: {
        onChangeAsyncDebounceMs: 500,
        onChangeAsync: async () => undefined,
        onBlurAsyncDebounceMs: 1000,
        onBlurAsync: async () => undefined,
      },
    })

    const unmount = field.mount()
    field.setValue('first')
    await vi.advanceTimersByTimeAsync(100)
    unmount()

    field.mount()
    field.setValue('second')
    field.handleBlur()

    await vi.advanceTimersByTimeAsync(600)
    expect(field.getMeta().isValidating).toBe(true)

    await vi.runAllTimersAsync()
    expect(field.getMeta().isValidating).toBe(false)
  })

  it('should settle replaced and pending validations on unmount', async () => {
    vi.useFakeTimers()

    const form = new FormApi({
      defaultValues: {
        name: 'test',
      },
    })

    form.mount()

    const field = new FieldApi({
      form,
      name: 'name',
      validators: {
        onChangeAsyncDebounceMs: 500,
        onChangeAsync: async () => 'error',
      },
    })

    const unmount = field.mount()
    field.setValue('first', { dontValidate: true })
    const settled = vi.fn()
    void Promise.resolve(field.validate('change')).then(settled)
    await vi.advanceTimersByTimeAsync(100)
    void Promise.resolve(field.validate('change')).then(settled)
    await vi.advanceTimersByTimeAsync(100)
    unmount()

    await vi.advanceTimersByTimeAsync(0)
    expect(settled).toHaveBeenCalledTimes(2)
    expect(form.getFieldMeta('name')?.errorMap.onChange).toBeUndefined()
    expect(form.getFieldMeta('name')?.isValidating).toBe(false)
  })

  it('should not count a running validation from before an unmount after remounting', async () => {
    vi.useFakeTimers()

    const form = new FormApi({
      defaultValues: {
        name: 'test',
      },
    })

    form.mount()

    const field = new FieldApi({
      form,
      name: 'name',
      validators: {
        onChangeAsync: async () => {
          await sleep(300)
          return undefined
        },
        onBlurAsync: async () => {
          await sleep(1000)
          return undefined
        },
      },
    })

    const unmount = field.mount()
    field.setValue('first')
    await vi.advanceTimersByTimeAsync(100)
    unmount()

    field.mount()
    field.handleBlur()

    await vi.advanceTimersByTimeAsync(500)
    expect(field.getMeta().isValidating).toBe(true)

    await vi.runAllTimersAsync()
    expect(field.getMeta().isValidating).toBe(false)
  })

  it.each(['the same instance', 'a new instance'])(
    'should not submit before a field remounted as %s has validated',
    async (remountedAs) => {
      vi.useFakeTimers()

      const onSubmit = vi.fn()
      const onSubmitInvalid = vi.fn()
      const form = new FormApi({
        defaultValues: {
          name: 'other',
        },
        onSubmit,
        onSubmitInvalid,
      })

      form.mount()

      const createField = () =>
        new FieldApi({
          form,
          name: 'name',
          validators: {
            onChangeAsync: async ({ value }) => {
              await sleep(100)
              return value === 'other'
                ? 'Please enter a different value'
                : undefined
            },
          },
        })

      const field = createField()
      const unmount = field.mount()

      const submitted = form.handleSubmit()
      await vi.advanceTimersByTimeAsync(50)
      unmount()
      const remounted =
        remountedAs === 'the same instance' ? field : createField()
      remounted.mount()

      await vi.runAllTimersAsync()
      await submitted

      expect(onSubmit).not.toHaveBeenCalled()
      expect(onSubmitInvalid).toHaveBeenCalledTimes(1)
      expect(form.state.isSubmitting).toBe(false)
      expect(remounted.getMeta().errors).toStrictEqual([
        'Please enter a different value',
      ])
    },
  )

  it('should submit when a field unmounts for good while it is validating', async () => {
    vi.useFakeTimers()

    const onSubmit = vi.fn()
    const form = new FormApi({
      defaultValues: {
        name: 'other',
      },
      onSubmit,
    })

    form.mount()

    const field = new FieldApi({
      form,
      name: 'name',
      validators: {
        onChangeAsync: async () => {
          await sleep(100)
          return 'error'
        },
      },
    })

    const unmount = field.mount()
    const submitted = form.handleSubmit()
    await vi.advanceTimersByTimeAsync(50)
    unmount()

    await vi.runAllTimersAsync()
    await submitted

    expect(onSubmit).toHaveBeenCalledTimes(1)
  })

  it('should not start validating a field that unmounted during form validation', async () => {
    vi.useFakeTimers()

    const form = new FormApi({
      defaultValues: {
        name: 'test',
        confirm: '',
      },
      validators: {
        onChangeAsync: async () => {
          await sleep(100)
          return undefined
        },
      },
    })

    form.mount()

    const onChangeAsync = vi.fn(async () => 'stale error')
    const field = new FieldApi({
      form,
      name: 'name',
      validators: { onChangeAsync },
    })
    const linkedOnChangeAsync = vi.fn(async () => 'linked error')
    const linkedField = new FieldApi({
      form,
      name: 'confirm',
      validators: {
        onChangeListenTo: ['name'],
        onChangeAsync: linkedOnChangeAsync,
      },
    })

    const unmount = field.mount()
    linkedField.mount()
    linkedField.setMeta((prev) => ({ ...prev, isTouched: true }))

    field.setValue('first')
    await vi.advanceTimersByTimeAsync(50)
    unmount()
    field.mount()

    await vi.runAllTimersAsync()

    expect(onChangeAsync).not.toHaveBeenCalled()
    expect(field.getMeta().errors).toStrictEqual([])
    expect(field.getMeta().isValidating).toBe(false)
    expect(linkedOnChangeAsync).toHaveBeenCalledTimes(1)
    expect(linkedField.getMeta().errors).toStrictEqual(['linked error'])
    expect(linkedField.getMeta().isValidating).toBe(false)
  })

  it('should shift array meta in order when an insert replaces a running validation', async () => {
    vi.useFakeTimers()

    const form = new FormApi({
      defaultValues: {
        items: ['a', 'b'],
      },
    })

    form.mount()

    const items = new FieldApi({
      form,
      name: 'items',
      validators: {
        onChangeAsyncDebounceMs: 500,
        onChangeAsync: async () => {
          await sleep(200)
          return undefined
        },
      },
    })

    items.mount()
    new FieldApi({ form, name: 'items[0]' }).mount()
    const second = new FieldApi({ form, name: 'items[1]' })
    second.mount()
    second.setMeta((prev) => ({ ...prev, isBlurred: true }))

    const inserts = [items.insertValue(0, 'x')]
    new FieldApi({ form, name: 'items[2]' }).mount()
    await vi.advanceTimersByTimeAsync(100)
    inserts.push(items.insertValue(2, 'y'))
    new FieldApi({ form, name: 'items[3]' }).mount()
    await vi.advanceTimersByTimeAsync(600)
    inserts.push(items.insertValue(0, 'z'))
    new FieldApi({ form, name: 'items[4]' }).mount()

    await vi.runAllTimersAsync()
    await Promise.all(inserts)

    expect(form.state.values.items).toStrictEqual(['z', 'x', 'a', 'y', 'b'])
    expect(
      [0, 1, 2, 3, 4].map((i) => form.getFieldMeta(`items[${i}]`)?.isBlurred),
    ).toStrictEqual([false, false, false, false, true])
  })

  it('should shift array meta in order when inserts replace a pending validation', async () => {
    vi.useFakeTimers()

    const form = new FormApi({
      defaultValues: {
        items: ['a', 'b'],
      },
    })

    form.mount()

    const items = new FieldApi({
      form,
      name: 'items',
      validators: {
        onChangeAsyncDebounceMs: 500,
        onChangeAsync: async () => undefined,
      },
    })
    const first = new FieldApi({ form, name: 'items[0]' })
    const second = new FieldApi({ form, name: 'items[1]' })

    items.mount()
    first.mount()
    second.mount()
    second.setMeta((prev) => ({ ...prev, isBlurred: true }))

    const inserts = [items.insertValue(0, 'x'), items.insertValue(2, 'y')]
    new FieldApi({ form, name: 'items[2]' }).mount()
    new FieldApi({ form, name: 'items[3]' }).mount()
    await vi.runAllTimersAsync()
    await Promise.all(inserts)

    expect(form.state.values.items).toStrictEqual(['x', 'a', 'y', 'b'])
    expect(form.getFieldMeta('items[3]')?.isBlurred).toBe(true)
    expect(form.getFieldMeta('items[2]')?.isBlurred).toBe(false)
  })

  it('should run validation onBlur', () => {
    const form = new FormApi({
      defaultValues: {
        name: 'other',
      },
    })

    form.mount()

    const field = new FieldApi({
      form,
      name: 'name',
      validators: {
        onBlur: ({ value }) => {
          if (value === 'other') return 'Please enter a different value'
          return
        },
      },
    })

    field.mount()

    field.setValue('other')
    field.validate('blur')
    expect(field.getMeta().isValid).toBe(false)
    expect(field.getMeta().errors).toContain('Please enter a different value')
    expect(field.getMeta().errorMap).toMatchObject({
      onBlur: 'Please enter a different value',
    })
  })

  it('should run async validation onBlur', async () => {
    vi.useFakeTimers()

    const form = new FormApi({
      defaultValues: {
        name: 'test',
      },
    })

    form.mount()

    const field = new FieldApi({
      form,
      name: 'name',
      validators: {
        onBlurAsync: async ({ value }) => {
          await sleep(1000)
          if (value === 'other') return 'Please enter a different value'
          return
        },
      },
    })

    field.mount()
    expect(field.getMeta().isValid).toBe(true)
    expect(field.getMeta().errors.length).toBe(0)
    field.setValue('other')
    field.validate('blur')
    await vi.runAllTimersAsync()
    expect(field.getMeta().isValid).toBe(false)
    expect(field.getMeta().errors).toContain('Please enter a different value')
    expect(field.getMeta().errorMap).toMatchObject({
      onBlur: 'Please enter a different value',
    })
  })

  it('should run async validation onBlur with debounce', async () => {
    vi.useFakeTimers()
    const sleepMock = vi.fn().mockImplementation(sleep)

    const form = new FormApi({
      defaultValues: {
        name: 'test',
      },
    })

    form.mount()

    const field = new FieldApi({
      form,
      name: 'name',
      validators: {
        onBlurAsyncDebounceMs: 1000,
        onBlurAsync: async ({ value }) => {
          await sleepMock(10)
          if (value === 'other') return 'Please enter a different value'
          return
        },
      },
    })

    field.mount()

    expect(field.getMeta().isValid).toBe(true)
    expect(field.getMeta().errors.length).toBe(0)
    field.setValue('other')
    field.validate('blur')
    field.validate('blur')
    await vi.runAllTimersAsync()
    // sleepMock will have been called 2 times without onBlurAsyncDebounceMs
    expect(sleepMock).toHaveBeenCalledTimes(1)
    expect(field.getMeta().isValid).toBe(false)
    expect(field.getMeta().errors).toContain('Please enter a different value')
    expect(field.getMeta().errorMap).toMatchObject({
      onBlur: 'Please enter a different value',
    })
  })

  it('should run async validation onBlur with asyncDebounceMs', async () => {
    vi.useFakeTimers()
    const sleepMock = vi.fn().mockImplementation(sleep)

    const form = new FormApi({
      defaultValues: {
        name: 'test',
      },
    })

    form.mount()

    const field = new FieldApi({
      form,
      name: 'name',
      asyncDebounceMs: 1000,
      validators: {
        onBlurAsync: async ({ value }) => {
          await sleepMock(10)
          if (value === 'other') return 'Please enter a different value'
          return
        },
      },
    })

    field.mount()

    expect(field.getMeta().isValid).toBe(true)
    expect(field.getMeta().errors.length).toBe(0)
    field.setValue('other')
    field.validate('blur')
    field.validate('blur')
    await vi.runAllTimersAsync()
    // sleepMock will have been called 2 times without asyncDebounceMs
    expect(sleepMock).toHaveBeenCalledTimes(1)
    expect(field.getMeta().isValid).toBe(false)
    expect(field.getMeta().errors).toContain('Please enter a different value')
    expect(field.getMeta().errorMap).toMatchObject({
      onBlur: 'Please enter a different value',
    })
  })

  it('should run async validation onSubmit', async () => {
    vi.useFakeTimers()

    const form = new FormApi({
      defaultValues: {
        name: 'test',
      },
    })

    form.mount()

    const field = new FieldApi({
      form,
      name: 'name',
      validators: {
        onSubmitAsync: async ({ value }) => {
          await sleep(1000)
          if (value === 'other') return 'Please enter a different value'
          return
        },
      },
    })

    field.mount()

    expect(field.getMeta().isValid).toBe(true)
    expect(field.getMeta().errors.length).toBe(0)
    field.setValue('other')
    field.validate('submit')
    await vi.runAllTimersAsync()
    expect(field.getMeta().isValid).toBe(false)
    expect(field.getMeta().errors).toContain('Please enter a different value')
    expect(field.getMeta().errorMap).toMatchObject({
      onSubmit: 'Please enter a different value',
    })
  })

  it('should run listener onChange', () => {
    const form = new FormApi({
      defaultValues: {
        name: 'test',
      },
    })

    form.mount()

    let triggered!: string
    const field = new FieldApi({
      form,
      name: 'name',
      listeners: {
        onChange: ({ value }) => {
          triggered = value
        },
      },
    })

    field.mount()

    field.setValue('other')
    expect(triggered).toStrictEqual('other')
  })

  it('should not run the listener onChange on mount', () => {
    const form = new FormApi({
      defaultValues: {
        name: 'test',
      },
    })

    let triggered!: string
    const field = new FieldApi({
      form,
      name: 'name',
      listeners: {
        onChange: ({ value }) => {
          triggered = value
        },
      },
    })

    field.mount()

    expect(triggered).toStrictEqual(undefined)
  })

  it('should change the form state when running listener onChange', () => {
    const form = new FormApi({
      defaultValues: {
        name: 'foo',
        greet: 'bar',
      },
    })

    form.mount()

    const field = new FieldApi({
      form,
      name: 'name',
      listeners: {
        onChange: ({ value }) => {
          form.setFieldValue('greet', `hello ${value}`)
        },
      },
    })

    field.mount()

    field.setValue('baz')
    expect(form.getFieldValue('name')).toStrictEqual('baz')
    expect(form.getFieldValue('greet')).toStrictEqual('hello baz')
  })

  it('should run the onChange listener when the field array is changed', () => {
    const form = new FormApi({
      defaultValues: {
        items: ['one', 'two'],
      },
    })
    form.mount()

    let arr!: string[]

    const field = new FieldApi({
      form,
      name: 'items',
      listeners: {
        onChange: ({ value }) => {
          arr = value
        },
      },
    })
    field.mount()

    field.removeValue(1)
    expect(arr).toStrictEqual(['one'])

    field.replaceValue(0, 'start')
    expect(arr).toStrictEqual(['start'])

    field.pushValue('end')
    expect(arr).toStrictEqual(['start', 'end'])

    field.insertValue(1, 'middle')
    expect(arr).toStrictEqual(['start', 'middle', 'end'])

    field.swapValues(0, 2)
    expect(arr).toStrictEqual(['end', 'middle', 'start'])

    field.moveValue(0, 1)
    expect(arr).toStrictEqual(['middle', 'end', 'start'])

    field.clearValues()
    expect(arr).toStrictEqual([])
  })

  it('should not break when clearValues is called on a non-array field', () => {
    const form = new FormApi({
      defaultValues: {
        name: 'foo',
      },
    })

    form.mount()

    const field = new FieldApi({
      form,
      name: 'name',
    })

    field.mount()

    expect(() => field.clearValues()).not.toThrow()
  })

  it('should reset the form on a listener', () => {
    const form = new FormApi({
      defaultValues: {
        name: 'foo',
        greet: 'bar',
      },
    })

    form.mount()

    const field = new FieldApi({
      form,
      name: 'name',
      listeners: {
        onChange: () => {
          form.reset({
            ...form.state.values,
            greet: '',
          })
        },
      },
    })

    field.mount()

    field.setValue('other')
    expect(form.getFieldValue('name')).toStrictEqual('other')
    expect(form.getFieldValue('greet')).toStrictEqual('')
  })

  it('should run listener onBlur', () => {
    const form = new FormApi({
      defaultValues: {
        name: 'test',
      },
    })

    let triggered!: string
    const field = new FieldApi({
      form,
      name: 'name',
      listeners: {
        onBlur: ({ value }) => {
          triggered = value
        },
      },
    })

    field.mount()

    field.handleBlur()
    expect(triggered).toStrictEqual('test')
  })

  it('should run listener onMount', () => {
    const form = new FormApi({
      defaultValues: {
        name: 'test',
      },
    })

    let triggered!: string
    const field = new FieldApi({
      form,
      name: 'name',
      listeners: {
        onMount: ({ value }) => {
          triggered = value
        },
      },
    })

    field.mount()

    expect(triggered).toStrictEqual('test')
  })

  it('should run listener onUnmount', () => {
    const form = new FormApi({
      defaultValues: {
        name: 'test',
      },
    })

    let triggered: string | undefined
    const field = new FieldApi({
      form,
      name: 'name',
      listeners: {
        onUnmount: ({ value }) => {
          triggered = value
        },
      },
    })

    const unmount = field.mount()
    expect(triggered).toBeUndefined()

    unmount()
    expect(triggered).toStrictEqual('test')
  })

  it('should run form listener onFieldUnmount', () => {
    let capturedName: string | undefined

    const form = new FormApi({
      defaultValues: {
        name: 'test',
      },
      listeners: {
        onFieldUnmount: ({ fieldApi }) => {
          capturedName = fieldApi.name as string
        },
      },
    })

    form.mount()

    const field = new FieldApi({
      form,
      name: 'name',
    })

    const unmount = field.mount()
    expect(capturedName).toBeUndefined()

    unmount()
    expect(capturedName).toStrictEqual('name')
  })

  it('should not run onUnmount listener if fieldInfo was already deleted', () => {
    const onUnmount = vi.fn()

    const form = new FormApi({
      defaultValues: {
        name: '',
      },
    })

    form.mount()

    const field = new FieldApi({
      form,
      name: 'name',
      listeners: { onUnmount },
    })

    const unmount = field.mount()
    form.deleteField('name')

    expect(() => unmount()).not.toThrow()
    expect(onUnmount).not.toHaveBeenCalled()
  })

  it('should contain multiple errors when running validation onBlur and onChange', () => {
    const form = new FormApi({
      defaultValues: {
        name: 'other',
      },
    })

    form.mount()

    const field = new FieldApi({
      form,
      name: 'name',
      validators: {
        onBlur: ({ value }) => {
          if (value === 'other') return 'Please enter a different value'
          return
        },
        onChange: ({ value }) => {
          if (value === 'other') return 'Please enter a different value'
          return
        },
      },
    })

    field.mount()

    field.setValue('other')
    field.validate('blur')
    expect(field.getMeta().isValid).toBe(false)
    expect(field.getMeta().errors).toStrictEqual([
      'Please enter a different value',
      'Please enter a different value',
    ])
    expect(field.getMeta().errorMap).toEqual({
      onBlur: 'Please enter a different value',
      onChange: 'Please enter a different value',
    })
  })

  it('should reset onChange errors when the issue is resolved', () => {
    const form = new FormApi({
      defaultValues: {
        name: 'other',
      },
    })

    form.mount()

    const field = new FieldApi({
      form,
      name: 'name',
      validators: {
        onChange: ({ value }) => {
          if (value === 'other') return 'Please enter a different value'
          return
        },
      },
    })

    field.mount()

    field.setValue('other')
    expect(field.getMeta().isValid).toBe(false)
    expect(field.getMeta().errors).toStrictEqual([
      'Please enter a different value',
    ])
    expect(field.getMeta().errorMap).toEqual({
      onChange: 'Please enter a different value',
    })
    field.setValue('test')
    expect(field.getMeta().isValid).toBe(true)
    expect(field.getMeta().errors).toStrictEqual([])
    expect(field.getMeta().errorMap).toEqual({})
  })

  it('should handle default value on field using state.value', async () => {
    interface Form {
      name: string
    }
    const form = new FormApi({ defaultValues: {} as Form })

    form.mount()

    const field = new FieldApi({
      form,
      name: 'name',
      defaultValue: 'test',
    })

    field.mount()

    expect(field.state.value).toBe('test')
  })

  // test the unmounting of the fieldAPI
  it('should preserve value on unmount', () => {
    const form = new FormApi({
      defaultValues: {
        name: 'test',
      },
    })

    form.mount()

    const field = new FieldApi({
      form,
      name: 'name',
    })

    field.mount()
    expect(form.getFieldInfo(field.name).instance).toBeDefined()
    expect(form.getFieldInfo(field.name)).toBeDefined()
  })

  it('should clear meta on unmount while preserving value', async () => {
    const form = new FormApi({
      defaultValues: {
        firstName: 'a',
        lastName: 'abc',
      },
      onSubmit: () => {},
    })

    form.mount()

    const firstName = new FieldApi({
      form,
      name: 'firstName',
    })
    const lastName = new FieldApi({
      form,
      name: 'lastName',
      validators: {
        onSubmit: ({ value }) =>
          value.length >= 5 ? undefined : 'last name must be at least 5 chars',
      },
    })

    firstName.mount()
    const unmountLastName = lastName.mount()

    await form.handleSubmit()
    expect(form.state.canSubmit).toBe(false)
    expect(lastName.getMeta().errors).toContain(
      'last name must be at least 5 chars',
    )

    expect(unmountLastName).toBeTypeOf('function')
    unmountLastName()

    expect(form.getFieldValue('lastName')).toBe('abc')
    expect(form.state.fieldMeta.lastName).toMatchObject({
      isTouched: true,
      isValid: true,
      errors: [],
    })
    expect(form.state.canSubmit).toBe(true)

    const remountedLastName = new FieldApi({
      form,
      name: 'lastName',
      validators: {
        onSubmit: ({ value }) =>
          value.length >= 5 ? undefined : 'last name must be at least 5 chars',
      },
    })

    remountedLastName.mount()
    expect(remountedLastName.getMeta().errors).toStrictEqual([])
    expect(remountedLastName.getMeta().isTouched).toBe(true)
    expect(remountedLastName.getValue()).toBe('abc')
  })

  it('should preserve field-level defaultValue changes across unmount remount cleanup', () => {
    const form = new FormApi({
      defaultValues: {} as { name?: string },
    })

    form.mount()

    const field = new FieldApi({
      form,
      name: 'name',
      defaultValue: 'initial',
    })

    const unmount = field.mount()
    field.setValue('changed')
    expect(unmount).toBeTypeOf('function')
    unmount()

    const remountedField = new FieldApi({
      form,
      name: 'name',
      defaultValue: 'initial',
    })

    remountedField.mount()
    expect(remountedField.getValue()).toBe('changed')
  })

  it('should not apply in-flight async validation results after unmount', async () => {
    vi.useFakeTimers()

    let resolveValidation!: () => void
    const validationPromise = new Promise<void>((resolve) => {
      resolveValidation = resolve
    })

    const form = new FormApi({
      defaultValues: {
        name: '',
      },
    })

    form.mount()

    const field = new FieldApi({
      form,
      name: 'name',
      validators: {
        onChangeAsyncDebounceMs: 0,
        onChangeAsync: async () => {
          await validationPromise
          return 'async error should be ignored after unmount'
        },
      },
    })

    const unmount = field.mount()

    field.setValue('trigger')
    await vi.runAllTimersAsync()

    expect(unmount).toBeTypeOf('function')
    unmount()
    resolveValidation()
    await vi.runAllTimersAsync()

    expect(form.state.fieldMeta.name).toMatchObject({
      isTouched: true,
      isValid: true,
      errors: [],
    })

    vi.useRealTimers()
  })

  it('should cancel debounced field and form listeners on unmount', async () => {
    vi.useFakeTimers()

    const fieldListener = vi.fn()
    const formListener = vi.fn()

    const form = new FormApi({
      defaultValues: {
        name: '',
      },
      listeners: {
        onChange: formListener,
        onChangeDebounceMs: 200,
      },
    })

    form.mount()

    const field = new FieldApi({
      form,
      name: 'name',
      listeners: {
        onChange: fieldListener,
        onChangeDebounceMs: 200,
      },
    })

    const unmount = field.mount()
    field.setValue('trigger')
    expect(unmount).toBeTypeOf('function')
    unmount()

    await vi.advanceTimersByTimeAsync(500)

    expect(fieldListener).toHaveBeenCalledTimes(0)
    expect(formListener).toHaveBeenCalledTimes(0)

    vi.useRealTimers()
  })

  it('should ignore cleanup when fieldInfo was deleted before unmount', () => {
    const form = new FormApi({
      defaultValues: {
        name: '',
      },
    })

    form.mount()

    const field = new FieldApi({
      form,
      name: 'name',
    })

    const unmount = field.mount()
    form.deleteField('name')

    expect(unmount).toBeTypeOf('function')
    expect(() => unmount()).not.toThrow()
  })

  it('should not clear newer instance state when older instance unmounts', () => {
    const form = new FormApi({
      defaultValues: {
        name: '',
      },
    })

    form.mount()

    const oldField = new FieldApi({
      form,
      name: 'name',
    })
    const oldUnmount = oldField.mount()

    const newField = new FieldApi({
      form,
      name: 'name',
    })
    newField.mount()
    newField.setValue('new value')

    expect(oldUnmount).toBeTypeOf('function')
    oldUnmount()

    expect(form.getFieldInfo('name').instance).toBe(newField)
    expect(newField.getValue()).toBe('new value')
    expect(newField.getMeta().isTouched).toBe(true)
  })

  it('should not cancel newer instance async validation when older instance unmounts', async () => {
    vi.useFakeTimers()

    const form = new FormApi({
      defaultValues: {
        name: '',
      },
    })

    form.mount()

    const oldField = new FieldApi({
      form,
      name: 'name',
    })
    const oldUnmount = oldField.mount()

    const newField = new FieldApi({
      form,
      name: 'name',
      validators: {
        onChangeAsyncDebounceMs: 10,
        onChangeAsync: async ({ value }) =>
          value === 'taken' ? 'name is taken' : undefined,
      },
    })

    newField.mount()
    newField.setValue('taken')

    expect(oldUnmount).toBeTypeOf('function')
    oldUnmount()

    await vi.runAllTimersAsync()

    expect(newField.getMeta().errors).toContain('name is taken')

    vi.useRealTimers()
  })

  it('should ignore stale async validation results from an older remounted instance', async () => {
    vi.useFakeTimers()

    let resolve!: () => void
    const promise = new Promise((r) => {
      resolve = r as never
    })

    const form = new FormApi({
      defaultValues: {
        name: '',
      },
    })

    form.mount()

    const oldField = new FieldApi({
      form,
      name: 'name',
      validators: {
        onChangeAsyncDebounceMs: 0,
        onChangeAsync: async () => {
          await promise
          return 'stale error'
        },
      },
    })

    oldField.mount()
    oldField.setValue('taken')
    await vi.runAllTimersAsync()

    const newField = new FieldApi({
      form,
      name: 'name',
    })
    newField.mount()

    resolve()
    await vi.runAllTimersAsync()

    expect(newField.getMeta().errors).toStrictEqual([])

    vi.useRealTimers()
  })

  it('should surface thrown async validator errors', async () => {
    vi.useFakeTimers()

    const form = new FormApi({
      defaultValues: {
        name: '',
      },
    })

    form.mount()

    const field = new FieldApi({
      form,
      name: 'name',
      validators: {
        onChangeAsyncDebounceMs: 0,
        onChangeAsync: async () => {
          throw 'async validation failed'
        },
      },
    })

    field.mount()
    field.setValue('test')
    await vi.runAllTimersAsync()

    expect(field.getMeta().errors).toContain('async validation failed')

    vi.useRealTimers()
  })

  it('should show onSubmit errors', async () => {
    const form = new FormApi({
      defaultValues: {
        firstName: '',
      },
    })

    form.mount()

    const field = new FieldApi({
      form,
      name: 'firstName',
      validators: {
        onSubmit: ({ value }) =>
          value.length > 0 ? undefined : 'first name is required',
      },
    })

    field.mount()

    await form.handleSubmit()
    expect(field.getMeta().isValid).toBe(false)
    expect(field.getMeta().errors).toStrictEqual(['first name is required'])
  })

  it('should show onMount errors', async () => {
    const form = new FormApi({
      defaultValues: {
        firstName: '',
      },
    })

    const field = new FieldApi({
      form,
      name: 'firstName',
      validators: {
        onMount: ({ value }) =>
          value.length > 0 ? undefined : 'first name is required',
      },
    })

    form.mount()
    field.mount()

    expect(field.getMeta().isValid).toBe(false)
    expect(field.getMeta().errors).toStrictEqual(['first name is required'])
  })

  it('should disable submit with onMount errors', async () => {
    const form = new FormApi({
      defaultValues: {
        firstName: '',
      },
    })

    const field = new FieldApi({
      form,
      name: 'firstName',
      validators: {
        onMount: ({ value }) =>
          value.length > 0 ? undefined : 'first name is required',
      },
    })

    form.mount()
    field.mount()

    expect(form.state.canSubmit).toBe(false)
  })

  it('should remove onMount errors on a field when its value changes', async () => {
    const form = new FormApi({
      defaultValues: {
        firstName: '',
        lastName: '',
      },
    })

    const firstName = new FieldApi({
      form,
      name: 'firstName',
      validators: {
        onMount: ({ value }) =>
          value.length > 0 ? undefined : 'first name is required',
        onChange: ({ value }) =>
          value.length > 3 ? undefined : 'first name must be at least 4 chars',
      },
    })

    const lastName = new FieldApi({
      form,
      name: 'lastName',
      validators: {
        onMount: ({ value }) =>
          value.length > 0 ? undefined : 'last name is required',
        onChange: ({ value }) =>
          value.length > 3 ? undefined : 'last name must be at least 4 chars',
      },
    })

    form.mount()
    firstName.mount()
    lastName.mount()

    expect(firstName.getMeta().isValid).toBe(false)
    expect(firstName.getMeta().errorMap.onMount).toStrictEqual(
      'first name is required',
    )
    expect(firstName.getMeta().errors).toStrictEqual(['first name is required'])

    expect(lastName.getMeta().isValid).toBe(false)
    expect(lastName.getMeta().errors).toStrictEqual(['last name is required'])
    expect(lastName.getMeta().errorMap.onMount).toStrictEqual(
      'last name is required',
    )

    firstName.setValue('firstName')
    expect(firstName.getMeta().isValid).toBe(true)
    expect(firstName.getMeta().errors).toStrictEqual([])
    expect(firstName.getMeta().errorMap.onMount).toStrictEqual(undefined)

    expect(lastName.getMeta().isValid).toBe(false)
    expect(lastName.getMeta().errors).toStrictEqual(['last name is required'])
    expect(lastName.getMeta().errorMap.onMount).toStrictEqual(
      'last name is required',
    )

    firstName.setValue('f')
    expect(firstName.getMeta().isValid).toBe(false)
    expect(firstName.getMeta().errors).toStrictEqual([
      'first name must be at least 4 chars',
    ])
    expect(firstName.getMeta().errorMap.onMount).toStrictEqual(undefined)
    expect(firstName.getMeta().errorMap.onChange).toStrictEqual(
      'first name must be at least 4 chars',
    )
  })

  it('should cancel previous functions from an async validator with an abort signal', async () => {
    vi.useFakeTimers()

    const form = new FormApi({
      defaultValues: {
        firstName: '',
      },
    })

    form.mount()

    let resolve!: () => void
    const promise = new Promise((r) => {
      resolve = r as never
    })

    const fn = vi.fn()

    const field = new FieldApi({
      form,
      name: 'firstName',
      validators: {
        onChangeAsyncDebounceMs: 0,
        onChangeAsync: async ({ signal }) => {
          await promise
          if (signal.aborted) return
          fn()
          return undefined
        },
      },
    })

    field.mount()

    field.setValue('one')
    await vi.runAllTimersAsync()
    field.setValue('two')
    resolve()
    await vi.runAllTimersAsync()
    expect(fn).toHaveBeenCalledTimes(1)
  })

  it('should run onChange on a linked field', () => {
    const form = new FormApi({
      defaultValues: {
        password: '',
        confirm_password: '',
      },
    })

    form.mount()

    const passField = new FieldApi({
      form,
      name: 'password',
    })

    const passconfirmField = new FieldApi({
      form,
      name: 'confirm_password',
      validators: {
        onChangeListenTo: ['password'],
        onChange: ({ value, fieldApi }) => {
          if (value !== fieldApi.form.getFieldValue('password')) {
            return 'Passwords do not match'
          }
          return undefined
        },
      },
    })

    passField.mount()
    passconfirmField.mount()

    passField.setValue('one')
    expect(passconfirmField.getMeta().isValid).toBe(false)
    expect(passconfirmField.state.meta.errors).toStrictEqual([
      'Passwords do not match',
    ])
    passconfirmField.setValue('one')
    expect(passconfirmField.getMeta().isValid).toBe(true)
    expect(passconfirmField.state.meta.errors).toStrictEqual([])
    passField.setValue('two')
    expect(passconfirmField.getMeta().isValid).toBe(false)
    expect(passconfirmField.state.meta.errors).toStrictEqual([
      'Passwords do not match',
    ])
  })

  it('should run onBlur on a linked field', () => {
    const form = new FormApi({
      defaultValues: {
        password: '',
        confirm_password: '',
      },
    })

    form.mount()

    const passField = new FieldApi({
      form,
      name: 'password',
    })

    const passconfirmField = new FieldApi({
      form,
      name: 'confirm_password',
      validators: {
        onBlurListenTo: ['password'],
        onBlur: ({ value, fieldApi }) => {
          if (value !== fieldApi.form.getFieldValue('password')) {
            return 'Passwords do not match'
          }
          return undefined
        },
      },
    })

    passField.mount()
    passconfirmField.mount()

    passField.setValue('one')
    expect(passconfirmField.state.meta.errors).toStrictEqual([])
    passField.handleBlur()
    expect(passconfirmField.state.meta.errors).toStrictEqual([
      'Passwords do not match',
    ])
    passconfirmField.setValue('one')
    expect(passconfirmField.state.meta.errors).toStrictEqual([
      'Passwords do not match',
    ])
    passField.handleBlur()
    expect(passconfirmField.state.meta.errors).toStrictEqual([])
    passField.setValue('two')
    passField.handleBlur()
    expect(passconfirmField.state.meta.errors).toStrictEqual([
      'Passwords do not match',
    ])
  })

  it('should run onChangeAsync on a linked field', async () => {
    vi.useFakeTimers()
    let resolve!: () => void
    let promise = new Promise((r) => {
      resolve = r as never
    })

    const fn = vi.fn()

    const form = new FormApi({
      defaultValues: {
        password: '',
        confirm_password: '',
      },
    })

    form.mount()

    const passField = new FieldApi({
      form,
      name: 'password',
    })

    const passconfirmField = new FieldApi({
      form,
      name: 'confirm_password',
      validators: {
        onChangeListenTo: ['password'],
        onChangeAsync: async ({ value, fieldApi }) => {
          await promise
          fn()
          if (value !== fieldApi.form.getFieldValue('password')) {
            return 'Passwords do not match'
          }
          return undefined
        },
      },
    })

    passField.mount()
    passconfirmField.mount()

    passField.setValue('one')
    resolve()
    await vi.runAllTimersAsync()
    expect(passconfirmField.getMeta().isValid).toBe(false)
    expect(passconfirmField.state.meta.errors).toStrictEqual([
      'Passwords do not match',
    ])
    promise = new Promise((r) => {
      resolve = r as never
    })
    passconfirmField.setValue('one')
    resolve()
    await vi.runAllTimersAsync()
    expect(passconfirmField.getMeta().isValid).toBe(true)
    expect(passconfirmField.state.meta.errors).toStrictEqual([])
    promise = new Promise((r) => {
      resolve = r as never
    })
    passField.setValue('two')
    resolve()
    await vi.runAllTimersAsync()
    expect(passconfirmField.getMeta().isValid).toBe(false)
    expect(passconfirmField.state.meta.errors).toStrictEqual([
      'Passwords do not match',
    ])
  })

  it('should cancel linked field async validation when the target field unmounts', async () => {
    vi.useFakeTimers()

    let resolve!: () => void
    const promise = new Promise((r) => {
      resolve = r as never
    })

    const form = new FormApi({
      defaultValues: {
        password: '',
        confirm_password: '',
      },
    })

    form.mount()

    const passField = new FieldApi({
      form,
      name: 'password',
    })

    const passconfirmField = new FieldApi({
      form,
      name: 'confirm_password',
      validators: {
        onChangeListenTo: ['password'],
        onChangeAsyncDebounceMs: 0,
        onChangeAsync: async () => {
          await promise
          return 'Passwords do not match'
        },
      },
    })

    passField.mount()
    const unmount = passconfirmField.mount()

    passField.setValue('one')
    await vi.runAllTimersAsync()

    expect(unmount).toBeTypeOf('function')
    unmount()
    resolve()
    await vi.runAllTimersAsync()

    expect(form.state.fieldMeta.confirm_password).toMatchObject({
      errors: [],
      isValid: true,
    })

    vi.useRealTimers()
  })

  it('should add  a new value to the fieldApi errorMap', () => {
    interface Form {
      name: string
    }
    const form = new FormApi({ defaultValues: {} as Form })
    form.mount()
    const nameField = new FieldApi({
      form,
      name: 'name',
    })
    nameField.mount()
    nameField.setErrorMap({ onChange: "name can't be Josh" as never })
    expect(nameField.getMeta().isValid).toBe(false)
    expect(nameField.getMeta().errorMap.onChange).toEqual("name can't be Josh")
  })
  it('should preserve other values in the fieldApi errorMap when adding other values', () => {
    interface Form {
      name: string
    }
    const form = new FormApi({ defaultValues: {} as Form })
    form.mount()
    const nameField = new FieldApi({
      form,
      name: 'name',
    })
    nameField.mount()
    nameField.setErrorMap({ onChange: "name can't be Josh" as never })
    expect(nameField.getMeta().isValid).toBe(false)
    expect(nameField.getMeta().errorMap.onChange).toEqual("name can't be Josh")
    nameField.setErrorMap({ onBlur: 'name must begin with uppercase' as never })
    expect(nameField.getMeta().isValid).toBe(false)
    expect(nameField.getMeta().errorMap.onChange).toEqual("name can't be Josh")
    expect(nameField.getMeta().errorMap.onBlur).toEqual(
      'name must begin with uppercase',
    )
  })
  it('should replace errorMap value if it exists in the fieldApi object', () => {
    interface Form {
      name: string
    }
    const form = new FormApi({ defaultValues: {} as Form })
    form.mount()
    const nameField = new FieldApi({
      form,
      name: 'name',
    })
    nameField.mount()
    nameField.setErrorMap({ onChange: "name can't be Josh" as never })
    expect(nameField.getMeta().isValid).toBe(false)
    expect(nameField.getMeta().errorMap.onChange).toEqual("name can't be Josh")
    nameField.setErrorMap({ onChange: 'other validation error' as never })
    expect(nameField.getMeta().errorMap.onChange).toEqual(
      'other validation error',
    )
  })

  it('should have derived state on first render given defaultMeta', () => {
    const form = new FormApi({
      defaultValues: {
        name: '',
      },
    })
    form.mount()

    const nameField = new FieldApi({
      form,
      name: 'name',
      defaultMeta: {
        errorMap: {
          onChange: 'THERE IS AN ERROR',
        } as never,
      },
    })

    nameField.mount()
    expect(nameField.getMeta().errors).toEqual(['THERE IS AN ERROR'])
  })

  it('should remove the meta from deleted fields', async () => {
    const form = new FormApi({
      defaultValues: {
        names: [
          {
            firstName: 'John',
            lastName: '',
          },
          {
            firstName: 'Martha',
            lastName: 'Mustermann',
          },
        ],
      },
    })

    const field = new FieldApi({
      form,
      name: `names[${0}].lastName`,
      validators: {
        onMount: ({ value }) =>
          value.length > 0 ? undefined : 'Last name is required',
        onChange: ({ value }) =>
          value.length > 0 ? undefined : 'Last name is required',
      },
    })

    form.mount()
    field.mount()

    expect(form.state.canSubmit).toBe(false)

    await form.removeFieldValue('names', 0)

    expect(form.getFieldValue('names')).toEqual([
      {
        firstName: 'Martha',
        lastName: 'Mustermann',
      },
    ])

    expect(field.getMeta().isValid).toBe(true)
    expect(field.getMeta().errors).toStrictEqual([])
    expect(form.state.canSubmit).toBe(true)
  })

  it('should remove the meta from deleted object fields', async () => {
    const form = new FormApi({
      defaultValues: {
        names: {
          john: {
            firstName: 'John',
            lastName: '',
          },
          martha: {
            firstName: 'Martha',
            lastName: 'Mustermann',
          },
        },
      },
    })

    const field = new FieldApi({
      form,
      name: 'names.john.lastName',
      validators: {
        onChange: () => 'Last name is required',
      },
    })

    form.mount()
    field.mount()

    field.setValue('JohnLastName')

    expect(form.state.canSubmit).toBe(false)

    form.deleteField('names.john')

    expect(form.getFieldValue('names')).toEqual({
      martha: {
        firstName: 'Martha',
        lastName: 'Mustermann',
      },
    })

    expect(field.getMeta().isValid).toBe(true)
    expect(field.getMeta().errorMap).toStrictEqual({})
    expect(field.getMeta().errors).toStrictEqual([])
    expect(form.state.canSubmit).toBe(true)
  })

  it('should debounce onChange listener', async () => {
    vi.useFakeTimers()
    const form = new FormApi({
      defaultValues: {
        name: '',
      },
    })

    form.mount()

    const onChangeMock = vi.fn()
    const field = new FieldApi({
      form,
      name: 'name',
      listeners: {
        onChange: onChangeMock,
        onChangeDebounceMs: 500,
      },
    })

    field.mount()

    field.handleChange('first')
    field.handleChange('second')
    expect(onChangeMock).not.toHaveBeenCalled()

    await vi.advanceTimersByTimeAsync(500)
    expect(onChangeMock).toHaveBeenCalledTimes(1)
    expect(onChangeMock).toHaveBeenCalledWith({
      value: 'second',
      fieldApi: field,
    })
  })

  it('should debounce onBlur listener', async () => {
    vi.useFakeTimers()
    const form = new FormApi({
      defaultValues: {
        name: '',
      },
    })

    form.mount()

    const onBlurMock = vi.fn()
    const field = new FieldApi({
      form,
      name: 'name',
      listeners: {
        onBlur: onBlurMock,
        onBlurDebounceMs: 300,
      },
    })

    field.mount()

    field.handleBlur()
    field.handleBlur()
    expect(onBlurMock).not.toHaveBeenCalled()

    await vi.advanceTimersByTimeAsync(300)
    expect(onBlurMock).toHaveBeenCalledTimes(1)
  })

  it('should pass the current value to the Standard Schema when calling parseValueWithSchema', async () => {
    const schema = z.string().min(3)

    const form = new FormApi({
      defaultValues: {
        firstName: '',
      },
    })
    form.mount()

    const field = new FieldApi({
      form,
      name: 'firstName',
    })
    field.mount()

    // The schema should complain that the value is too short
    const issueResult = field.parseValueWithSchema(schema)
    expect(issueResult).toBeDefined()
    expect(Array.isArray(issueResult)).toBe(true)
    expect(issueResult?.length).toBeGreaterThan(0)

    field.setValue('some long name that satisfies firstNameSchemaResult')
    // the schema should now be satisfied
    const successResult = field.parseValueWithSchema(schema)
    expect(successResult).toBeUndefined()
  })

  it('should pass the current value to the Standard Schema when calling parseValueWithSchemaAsync', async () => {
    const schema = z.string().min(3)

    const form = new FormApi({
      defaultValues: {
        firstName: '',
      },
    })
    form.mount()

    const field = new FieldApi({
      form,
      name: 'firstName',
    })
    field.mount()

    // The schema should complain that the value is too short
    const issuePromise = field.parseValueWithSchemaAsync(schema)
    expect(issuePromise).toBeInstanceOf(Promise)

    const issueResult = await issuePromise

    expect(issueResult).toBeDefined()
    expect(Array.isArray(issueResult)).toBe(true)
    expect(issueResult?.length).toBeGreaterThan(0)

    field.setValue('some long name that satisfies firstNameSchemaResult')
    // the schema should now be satisfied
    const successPromise = field.parseValueWithSchemaAsync(schema)
    expect(successPromise).toBeInstanceOf(Promise)

    const successResult = await successPromise
    expect(successResult).toBeUndefined()
  })

  it('should throw an error when passing an async Standard Schema to parseValueWithSchema', async () => {
    const testSchema = z.string().superRefine(async () => {
      await sleep(1000)
      return true
    })

    const form = new FormApi({
      defaultValues: {
        name: '',
      },
    })
    form.mount()

    const field = new FieldApi({
      form,
      name: 'name',
    })
    field.mount()

    // async passed to sync should error
    expect(() => {
      field.parseValueWithSchema(testSchema)
    }).toThrowError()
    // async to async is fine
    expect(() => {
      field.parseValueWithSchemaAsync(testSchema)
    }).not.toThrowError()
    // sync to async is also fine
    expect(() => {
      field.parseValueWithSchemaAsync(z.any())
    }).not.toThrowError()
  })

  it('should update submission meta when calling handleSubmit', async () => {
    let doError = true
    let externalAttemptsCounter = 0
    const form = new FormApi({
      defaultValues: {
        firstName: 'John',
        lastName: 'Doe',
      },
      validators: {
        onChange: () => (doError ? 'form error' : undefined),
      },
    })

    const firstNameField = new FieldApi({
      form,
      name: 'firstName',
    })
    const lastNameField = new FieldApi({
      form,
      name: 'lastName',
    })

    form.mount()
    firstNameField.mount()
    lastNameField.mount()

    // assert initial state
    expect(form.state.canSubmit).toBe(true)
    expect(form.state.isFormValid).toBe(true)
    expect(form.state.isSubmitted).toBe(false)
    expect(form.state.isSubmitSuccessful).toBe(false)
    expect(form.state.submissionAttempts).toBe(externalAttemptsCounter)

    await form.handleSubmit()
    externalAttemptsCounter += 1

    // error occurred. The meta should reflect it
    expect(form.state.canSubmit).toBe(false)
    expect(form.state.isFormValid).toBe(false)
    expect(form.state.isSubmitted).toBe(false)
    expect(form.state.isSubmitSuccessful).toBe(false)
    expect(form.state.submissionAttempts).toBe(externalAttemptsCounter)

    await form.handleSubmit()
    externalAttemptsCounter += 1

    // form has errors and was still submitted. Meta should reflect that
    expect(form.state.canSubmit).toBe(false)
    expect(form.state.isFormValid).toBe(false)
    expect(form.state.isSubmitted).toBe(false)
    expect(form.state.isSubmitSuccessful).toBe(false)
    expect(form.state.submissionAttempts).toBe(externalAttemptsCounter)

    // remove error and touched state
    doError = false
    form.validate('change')

    await form.handleSubmit()
    externalAttemptsCounter += 1

    // form had no errors, assert that it was successful
    expect(form.state.canSubmit).toBe(true)
    expect(form.state.isFormValid).toBe(true)
    expect(form.state.isSubmitted).toBe(true)
    expect(form.state.isSubmitSuccessful).toBe(true)
    expect(form.state.submissionAttempts).toBe(externalAttemptsCounter)
  })

  it('should touch all fields when calling handleSubmit regardless of errors', async () => {
    let doError = true
    const form = new FormApi({
      defaultValues: {
        firstName: 'John',
        lastName: 'Doe',
      },
      validators: {
        onChange: () => (doError ? 'form error' : undefined),
      },
    })

    const firstNameField = new FieldApi({
      form,
      name: 'firstName',
    })
    const lastNameField = new FieldApi({
      form,
      name: 'lastName',
    })

    form.mount()
    firstNameField.mount()
    lastNameField.mount()

    function undoTouchedState() {
      firstNameField.setMeta((prev) => ({ ...prev, isTouched: false }))
      lastNameField.setMeta((prev) => ({ ...prev, isTouched: false }))
    }

    // assert initial state
    expect(firstNameField.getMeta().isTouched).toBe(false)
    expect(lastNameField.getMeta().isTouched).toBe(false)

    await form.handleSubmit()

    // form has errors now. All fields should be touched
    expect(firstNameField.getMeta().isTouched).toBe(true)
    expect(lastNameField.getMeta().isTouched).toBe(true)

    undoTouchedState()
    await form.handleSubmit()

    // form has errors and was still submitted. Fields should still be touched
    expect(firstNameField.getMeta().isTouched).toBe(true)
    expect(lastNameField.getMeta().isTouched).toBe(true)

    // remove error
    doError = false
    form.validate('change')

    undoTouchedState()
    await form.handleSubmit()

    // submission succeeded. Fields should be touched
    expect(firstNameField.getMeta().isTouched).toBe(true)
    expect(lastNameField.getMeta().isTouched).toBe(true)
  })

  it('should not trigger form validators in handleSubmit if field validators errored', async () => {
    const validators = {
      onChange: () => 'onChange',
      onBlur: () => 'onBlur',
      onSubmit: () => 'onSubmit',
    }
    const allErrors = ['onChange', 'onBlur', 'onSubmit']
    const form = new FormApi({
      defaultValues: {
        firstName: 'John',
        lastName: 'Doe',
      },
      validators,
    })

    const firstNameField = new FieldApi({
      form,
      name: 'firstName',
      validators,
    })
    const lastNameField = new FieldApi({
      form,
      name: 'lastName',
      validators,
    })

    form.mount()
    firstNameField.mount()
    lastNameField.mount()

    // since we have no mount error, we expect all errors to be empty
    expect(form.state.canSubmit).toBe(true)
    expect(form.getAllErrors().form.errors).toEqual([])
    expect(firstNameField.getMeta().errors).toEqual([])
    expect(lastNameField.getMeta().errors).toEqual([])

    await form.handleSubmit()

    // after handling submission, the form should reflect the changes
    expect(form.state.canSubmit).toBe(false)
    expect(form.getAllErrors().form.errors).toEqual([])
    expect(firstNameField.getMeta().errors).toEqual(allErrors)
    expect(lastNameField.getMeta().errors).toEqual(allErrors)
  })

  it('should trigger form validators in handleSubmit if field validators are valid', async () => {
    const validators = {
      onChange: () => 'onChange',
      onBlur: () => 'onBlur',
      onSubmit: () => 'onSubmit',
    }
    const allErrors = ['onChange', 'onBlur', 'onSubmit']
    const form = new FormApi({
      defaultValues: {
        firstName: 'John',
        lastName: 'Doe',
      },
      validators,
    })

    const firstNameField = new FieldApi({
      form,
      name: 'firstName',
    })
    const lastNameField = new FieldApi({
      form,
      name: 'lastName',
    })

    form.mount()
    firstNameField.mount()
    lastNameField.mount()

    // since we have no mount error, we expect all errors to be empty
    expect(form.state.canSubmit).toBe(true)
    expect(form.getAllErrors().form.errors).toEqual([])
    expect(firstNameField.getMeta().errors).toEqual([])
    expect(lastNameField.getMeta().errors).toEqual([])

    await form.handleSubmit()

    // field validators passed, so form validators should've triggered
    expect(form.state.canSubmit).toBe(false)
    expect(form.getAllErrors().form.errors).toEqual(allErrors)
    expect(firstNameField.getMeta().errors).toEqual([])
    expect(lastNameField.getMeta().errors).toEqual([])
  })

  it('should update the errorSourceMap with field source when field async field error is added', async () => {
    vi.useFakeTimers()
    const form = new FormApi({
      defaultValues: {
        name: 'test',
      },
    })
    form.mount()

    const field = new FieldApi({
      form,
      name: 'name',
      validators: {
        onChangeAsync: async () => {
          return 'Error'
        },
      },
    })
    field.mount()

    field.setValue('test')
    await vi.runAllTimersAsync()

    expect(field.getMeta().errorSourceMap.onChange).toEqual('field')
  })

  it('should not run onChange validation when onBlur is triggered', () => {
    const form = new FormApi({
      defaultValues: { a: '' },
    })
    form.mount()

    const field = new FieldApi({
      form,
      name: 'a',
      validators: {
        onChange: () => 'Change error',
        onBlur: () => 'Blur error',
      },
    })
    field.mount()

    field.handleBlur()

    expect(field.state.meta.errors).toStrictEqual(['Blur error'])
  })

  describe('delayed field mounting', () => {
    it('should display validation errors on fields mounted after form validation', async () => {
      vi.useFakeTimers()
      const form = new FormApi({
        defaultValues: {
          existingField: '',
          delayedField: '',
        },
        validators: {
          onMount: ({ value }) => {
            const errors: Record<string, string> = {}
            if (!value.existingField) {
              errors.existingField = 'Existing field is required'
            }
            if (!value.delayedField) {
              errors.delayedField = 'Delayed field is required'
            }
            return { fields: errors }
          },
        },
      })

      form.mount()

      const existingField = new FieldApi({
        form,
        name: 'existingField',
      })
      existingField.mount()

      await vi.advanceTimersByTimeAsync(100)

      expect(form.state.fieldMeta.delayedField).toBeDefined()
      expect(form.state.fieldMeta.delayedField?.errorMap.onMount).toBe(
        'Delayed field is required',
      )

      const delayedField = new FieldApi({
        form,
        name: 'delayedField',
      })
      delayedField.mount()

      expect(delayedField.state.meta.errors).toContain(
        'Delayed field is required',
      )
      vi.useRealTimers()
    })

    it('should handle multiple delayed fields with different error types', async () => {
      vi.useFakeTimers()
      const form = new FormApi({
        defaultValues: {
          field1: '',
          field2: '',
          field3: '',
        },
        validators: {
          onMount: () => {
            return {
              fields: {
                field1: 'Field 1 error',
                field2: 'Field 2 error',
                field3: 'Field 3 error',
              },
            }
          },
        },
      })

      form.mount()

      await vi.advanceTimersByTimeAsync(50)

      // All fields should have fieldMeta with errors
      expect(form.state.fieldMeta.field1).toBeDefined()
      expect(form.state.fieldMeta.field2).toBeDefined()
      expect(form.state.fieldMeta.field3).toBeDefined()

      const field1 = new FieldApi({ form, name: 'field1' })
      field1.mount()

      await vi.advanceTimersByTimeAsync(25)

      const field2 = new FieldApi({ form, name: 'field2' })
      field2.mount()

      await vi.advanceTimersByTimeAsync(25)

      const field3 = new FieldApi({ form, name: 'field3' })
      field3.mount()

      expect(field1.state.meta.errors).toContain('Field 1 error')
      expect(field2.state.meta.errors).toContain('Field 2 error')
      expect(field3.state.meta.errors).toContain('Field 3 error')
      vi.useRealTimers()
    })

    it('should flatten errors when manually calling form.validate() before field mount', async () => {
      vi.useFakeTimers()
      const form = new FormApi({
        defaultValues: {
          name: '',
        },
        validators: {
          onChange: ({ value }) => {
            if (!value.name) {
              return {
                fields: {
                  name: 'Name is required',
                },
              }
            }
            return undefined
          },
        },
      })

      form.mount()

      // Manually validate BEFORE field mount
      await form.validate('change')

      // Now mount the field
      const field = new FieldApi({ form, name: 'name' })
      field.mount()

      // Errors should be flattened [error], not [[error]]
      expect(field.state.meta.errors).toEqual(['Name is required'])

      vi.useRealTimers()
    })

    it('should flatten Zod errors when manually calling form.validate() before field mount (Issue #1993)', async () => {
      vi.useFakeTimers()

      // Exact scenario from issue #1993
      const form = new FormApi({
        defaultValues: {
          show: false,
          firstName: '',
          lastName: '',
        },
        validators: {
          onChange: z.object({
            show: z.boolean(),
            firstName: z.string().min(1, 'First name required'),
            lastName: z.string().min(1, 'Last name required'),
          }),
        },
      })

      form.mount()

      // Simulate checkbox onChange that triggers validation BEFORE conditional fields mount
      // This is the exact bug scenario from issue #1993
      await form.validate('change')

      // Now mount the conditional field (like when show becomes true)
      const firstNameField = new FieldApi({ form, name: 'firstName' })
      firstNameField.mount()

      // Errors should be flattened array of Zod error objects
      // NOT: [[{ code: "too_small", message: "..." }]]
      // BUT: [{ code: "too_small", message: "..." }]
      expect(Array.isArray(firstNameField.state.meta.errors)).toBe(true)
      expect(Array.isArray(firstNameField.state.meta.errors[0])).toBe(false)

      // Should be able to access .message directly
      expect(firstNameField.state.meta.errors[0]).toHaveProperty('message')
      expect(firstNameField.state.meta.errors[0]).toHaveProperty('code')

      vi.useRealTimers()
    })

    it('should respect disableErrorFlat option for mounted fields', async () => {
      vi.useFakeTimers()
      const form = new FormApi({
        defaultValues: {
          name: '',
        },
        validators: {
          onChange: ({ value }) => {
            if (!value.name) {
              return {
                fields: {
                  name: [['Error level 1', 'Error level 2']],
                },
              }
            }
            return undefined
          },
        },
      })

      form.mount()

      // Mount field with disableErrorFlat: true FIRST
      const field = new FieldApi({
        form,
        name: 'name',
        disableErrorFlat: true,
      })
      field.mount()

      // Trigger validation after mount
      field.setValue('')
      await vi.advanceTimersByTimeAsync(50)

      // Errors should NOT be flattened when disableErrorFlat is true
      expect(field.state.meta.errors).toEqual([
        [['Error level 1', 'Error level 2']],
      ])

      vi.useRealTimers()
    })
  })

  describe('deleteField functionality', () => {
    it('should remove field from fieldInfo and fieldMeta', () => {
      const form = new FormApi({
        defaultValues: {
          fieldToDelete: 'test',
          keepField: 'keep',
        },
        validators: {
          onMount: () => {
            return {
              fields: {
                fieldToDelete: 'Field error',
                keepField: 'Keep field error',
              },
            }
          },
        },
      })

      form.mount()

      const field = new FieldApi({
        form,
        name: 'fieldToDelete',
      })
      field.mount()

      expect(form.fieldInfo.fieldToDelete).toBeDefined()
      expect(field.state.meta.errors).toContain('Field error')

      form.deleteField('fieldToDelete')

      expect(form.fieldInfo.fieldToDelete).toBeUndefined()
      expect(form.state.values.fieldToDelete).toBeUndefined()

      expect(form.fieldInfo.keepField).toBeDefined()
    })

    it('should remove nested fields when parent is deleted', () => {
      const form = new FormApi({
        defaultValues: {
          parent: {
            child1: 'value1',
            child2: 'value2',
          },
          otherField: 'other',
        },
      })

      form.mount()

      const parentField = new FieldApi({ form, name: 'parent' })
      const child1Field = new FieldApi({ form, name: 'parent.child1' })
      const child2Field = new FieldApi({ form, name: 'parent.child2' })
      const otherField = new FieldApi({ form, name: 'otherField' })

      parentField.mount()
      child1Field.mount()
      child2Field.mount()
      otherField.mount()

      expect(form.fieldInfo.parent).toBeDefined()
      expect(form.fieldInfo['parent.child1']).toBeDefined()
      expect(form.fieldInfo['parent.child2']).toBeDefined()
      expect(form.fieldInfo.otherField).toBeDefined()

      form.deleteField('parent')

      expect(form.fieldInfo.parent).toBeUndefined()
      expect(form.fieldInfo['parent.child1']).toBeUndefined()
      expect(form.fieldInfo['parent.child2']).toBeUndefined()

      expect(form.fieldInfo.otherField).toBeDefined()
    })

    it('should preserve sibling fields whose names share a prefix', () => {
      const form = new FormApi({
        defaultValues: {
          email: 'user@example.com',
          emailVerified: true,
          items: [{ price: 10, priceCurrency: 'USD' }],
        },
      })

      form.mount()

      const email = new FieldApi({ form, name: 'email' })
      const emailVerified = new FieldApi({ form, name: 'emailVerified' })
      const price = new FieldApi({ form, name: 'items[0].price' })
      const priceCurrency = new FieldApi({
        form,
        name: 'items[0].priceCurrency',
      })

      email.mount()
      emailVerified.mount()
      price.mount()
      priceCurrency.mount()

      form.deleteField('email')
      form.deleteField('items[0].price')

      expect(form.getFieldValue('emailVerified')).toBe(true)
      expect(form.fieldInfo.emailVerified).toBeDefined()
      expect(form.state.fieldMeta.emailVerified).toBeDefined()
      expect(form.getFieldValue('items[0].priceCurrency')).toBe('USD')
      expect(form.fieldInfo['items[0].priceCurrency']).toBeDefined()
      expect(form.state.fieldMeta['items[0].priceCurrency']).toBeDefined()
    })

    it('should remove field value and clean up fieldInfo entry', () => {
      const form = new FormApi({
        defaultValues: {
          fieldToRemove: 'initial value',
          keepField: 'keep value',
        },
      })

      form.mount()

      const field = new FieldApi({
        form,
        name: 'fieldToRemove',
      })
      const keepField = new FieldApi({
        form,
        name: 'keepField',
      })
      field.mount()
      keepField.mount()

      expect(form.state.values.fieldToRemove).toBe('initial value')
      expect(form.fieldInfo.fieldToRemove).toBeDefined()

      form.deleteField('fieldToRemove')

      expect(form.state.values.fieldToRemove).toBeUndefined()

      const fieldInfoKeys = Object.keys(form.fieldInfo)
      expect(fieldInfoKeys.includes('fieldToRemove')).toBe(false)

      expect(form.state.values.keepField).toBe('keep value')
      expect(form.fieldInfo.keepField).toBeDefined()
    })

    it('should remove field errors when deleteField is called', () => {
      const form = new FormApi({
        defaultValues: {
          fieldWithError: '',
          otherField: '',
        },
        validators: {
          onMount: () => {
            return {
              fields: {
                fieldWithError: 'Field error',
                otherField: 'Other error',
              },
            }
          },
        },
      })

      form.mount()

      const field = new FieldApi({
        form,
        name: 'fieldWithError',
      })
      field.mount()

      expect(field.state.meta.errors).toContain('Field error')

      form.deleteField('fieldWithError')

      expect(form.state.values.fieldWithError).toBeUndefined()
      expect(form.fieldInfo.fieldWithError).toBeUndefined()

      // Other field should still have its error
      const otherField = new FieldApi({ form, name: 'otherField' })
      otherField.mount()
      expect(otherField.state.meta.errors).toContain('Other error')
    })
  })

  describe('dynamic field management', () => {
    it('should handle dynamic addition and removal of fields', () => {
      const form = new FormApi({
        defaultValues: {
          dynamicFields: [] as string[],
        },
      })

      form.mount()

      form.setFieldValue('dynamicFields', ['field1', 'field2', 'field3'])

      const field1 = new FieldApi({ form, name: 'dynamicFields[0]' })
      const field2 = new FieldApi({ form, name: 'dynamicFields[1]' })
      const field3 = new FieldApi({ form, name: 'dynamicFields[2]' })

      field1.mount()
      field2.mount()
      field3.mount()

      expect(form.fieldInfo['dynamicFields[0]']).toBeDefined()
      expect(form.fieldInfo['dynamicFields[1]']).toBeDefined()
      expect(form.fieldInfo['dynamicFields[2]']).toBeDefined()

      form.deleteField('dynamicFields[1]')
      form.deleteField('dynamicFields[2]')

      const fieldInfoKeys = Object.keys(form.fieldInfo)
      expect(fieldInfoKeys.includes('dynamicFields[1]')).toBe(false)
      expect(fieldInfoKeys.includes('dynamicFields[2]')).toBe(false)

      expect(form.fieldInfo['dynamicFields[0]']).toBeDefined()
    })

    it('should maintain validation state consistency during field lifecycle', async () => {
      vi.useFakeTimers()
      const form = new FormApi({
        defaultValues: {
          showField: false,
          conditionalField: '',
        },
        validators: {
          onChange: ({ value }) => {
            if (value.showField && !value.conditionalField) {
              return {
                fields: {
                  conditionalField: 'Conditional field is required when shown',
                },
              }
            }
            return undefined
          },
        },
      })

      form.mount()

      const showFieldApi = new FieldApi({ form, name: 'showField' })
      showFieldApi.mount()

      showFieldApi.setValue(true)

      await vi.advanceTimersByTimeAsync(50)

      expect(form.state.fieldMeta.conditionalField).toBeDefined()
      expect(form.state.fieldMeta.conditionalField?.errorMap.onChange).toBe(
        'Conditional field is required when shown',
      )

      const conditionalField = new FieldApi({ form, name: 'conditionalField' })
      conditionalField.mount()

      expect(conditionalField.state.meta.errors).toContain(
        'Conditional field is required when shown',
      )

      form.deleteField('conditionalField')

      expect(form.fieldInfo.conditionalField).toBeUndefined()
      vi.useRealTimers()
    })
  })
})

describe('edge cases and error handling', () => {
  it('should handle deleteField on non-existent fields gracefully', () => {
    const form = new FormApi({
      defaultValues: {
        existingField: 'value',
      },
    })

    form.mount()

    expect(() => {
      form.deleteField('nonExistentField' as keyof typeof form.state.values)
    }).not.toThrow()

    expect(form.state.values.existingField).toBe('value')
  })

  it('should handle concurrent field operations correctly', async () => {
    const form = new FormApi({
      defaultValues: {
        field1: 'value1',
        field2: 'value2',
        field3: 'value3',
      },
    })

    form.mount()

    const field1 = new FieldApi({ form, name: 'field1' })
    const field2 = new FieldApi({ form, name: 'field2' })
    const field3 = new FieldApi({ form, name: 'field3' })

    field1.mount()
    field2.mount()
    field3.mount()

    const operations = [
      () => form.deleteField('field1'),
      () => form.deleteField('field2'),
      () => form.setFieldValue('field3', 'new value'),
    ]

    await Promise.all(operations.map((op) => Promise.resolve(op())))

    expect(form.fieldInfo.field1).toBeUndefined()
    expect(form.fieldInfo.field2).toBeUndefined()
    expect(form.fieldInfo.field3).toBeDefined()
    expect(form.state.values.field3).toBe('new value')
  })
  it('should allow setting to explicitly undefined', () => {
    const form = new FormApi({
      defaultValues: { a: '' as string | undefined },
    })
    form.mount()

    const field = new FieldApi({ form, name: 'a' })
    field.mount()

    expect(field.state.value).toBe('')
    field.handleChange(undefined)
    expect(field.state.value).toBeUndefined()
  })
})
