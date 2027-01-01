import { describe, expect, it, vi } from 'vitest'
import { z } from 'zod'
import { FieldApi, FormApi, formEventClient, mergeForm } from '../src/index'
import { revalidateLogic } from '../src/ValidationLogic'
import { sleep } from './utils'
import type {
  AnyFieldApi,
  AnyFormApi,
  AnyFormState,
  FormState,
} from '../src/index'

describe('form api', () => {
  it('should get default form state when default values are passed', () => {
    const form = new FormApi({
      defaultValues: {
        name: 'test',
      },
    })
    form.mount()
    expect(form.state).toMatchObject({
      values: {
        name: 'test',
      },
    })
  })

  it('should get default form state when default state is passed', () => {
    const form = new FormApi({
      defaultState: {
        submissionAttempts: 30,
      },
    })
    form.mount()
    expect(form.state).toMatchObject({
      submissionAttempts: 30,
    })
  })

  it('should handle updating form state', () => {
    const form = new FormApi({
      defaultValues: {
        name: 'test',
      },
    })
    form.mount()
    form.update({
      defaultValues: {
        name: 'other',
      },
      defaultState: {
        submissionAttempts: 300,
      },
    })

    expect(form.state).toMatchObject({
      values: {
        name: 'other',
      },
      submissionAttempts: 300,
    })
  })

  it('should reset the form state properly', () => {
    const form = new FormApi({
      defaultValues: {
        name: 'test',
      },
    })
    form.mount()
    form.setFieldValue('name', 'other', {
      dontUpdateMeta: true,
    })
    form.state.submissionAttempts = 300

    form.reset()

    expect(form.state).toMatchObject({
      values: {
        name: 'test',
      },
      fieldMeta: {},
      submissionAttempts: 0,
    })
  })

  it('should reset with provided custom default values', () => {
    const defaultValues = {
      name: 'test',
      surname: 'test2',
      age: 30,
    }
    const form = new FormApi({
      defaultValues: defaultValues,
    })

    form.mount()
    form.setFieldValue('name', 'other')

    expect(form.state.values).toEqual({
      name: 'other',
      surname: 'test2',
      age: 30,
    })

    form.reset()

    expect(form.state.values).toEqual(defaultValues)

    form.setFieldValue('name', 'other2')
    form.setFieldValue('age', 33)

    const resetValues = {
      name: 'reset name',
      age: 40,
      surname: 'reset surname',
    }
    form.reset(resetValues)

    expect(form.state).toMatchObject({
      values: {
        name: 'reset name',
        age: 40,
        surname: 'reset surname',
      },
    })
  })

  it('form should reset default value when resetting in onSubmit', async () => {
    const defaultValues = {
      name: '',
    }
    const form = new FormApi({
      defaultValues: defaultValues,
      onSubmit: ({ value }) => {
        form.reset(value)

        expect(form.options.defaultValues).toMatchObject({
          name: 'test',
        })
      },
    })
    form.mount()
    form.setFieldValue('name', 'test')
    form.handleSubmit()
  })

  it('should reset and set the new default values that are restored after an empty reset', () => {
    const form = new FormApi({ defaultValues: { name: 'initial' } })
    form.mount()

    const field = new FieldApi({ form, name: 'name' })
    field.mount()

    form.reset({ name: 'other' })
    expect(form.state.values).toEqual({ name: 'other' })

    field.handleChange('')
    form.reset()
    expect(form.state.values).toEqual({ name: 'other' })
  })

  it('should reset without setting the new default values that are restored after an empty reset if opts.keepDefaultValues is true', () => {
    const form = new FormApi({ defaultValues: { name: 'initial' } })
    form.mount()

    const field = new FieldApi({ form, name: 'name' })
    field.mount()

    form.reset({ name: 'other' }, { keepDefaultValues: true })
    expect(form.state.values).toEqual({ name: 'other' })

    field.handleChange('')
    form.reset()
    expect(form.state.values).toEqual({ name: 'initial' })
  })

  it('should prioritize field-level defaultValue over form-level defaultValues on reset', () => {
    const form = new FormApi({
      defaultValues: {
        name: 'form-default',
        age: 25,
      },
    })
    form.mount()

    const nameField = new FieldApi({
      form,
      name: 'name',
      defaultValue: 'field-default',
    })
    nameField.mount()

    const ageField = new FieldApi({
      form,
      name: 'age',
    })
    ageField.mount()

    // Change values
    nameField.setValue('changed-name')
    ageField.setValue(30)

    expect(form.state.values).toEqual({
      name: 'changed-name',
      age: 30,
    })

    // Reset without arguments - field-level defaultValue should take priority
    form.reset()

    expect(form.state.values).toEqual({
      name: 'field-default', // field's defaultValue, not form's
      age: 25, // form's defaultValues (no field-level default)
    })
  })

  it('should handle multiple fields with mixed mount states', () => {
    const form = new FormApi({
      defaultValues: {
        firstName: '',
        lastName: '',
        email: '',
      },
    })

    const firstNameField = new FieldApi({
      form,
      name: 'firstName',
    })

    firstNameField.mount()

    expect(form.state.fieldMeta.firstName).toBeDefined()

    expect(form.state.fieldMeta.email).toBeUndefined()

    const lastNameField = new FieldApi({
      form,
      name: 'lastName',
    })
    lastNameField.mount()

    expect(form.state.fieldMeta.lastName).toBeDefined()
  })

  it("should get a field's value", () => {
    const form = new FormApi({
      defaultValues: {
        name: 'test',
      },
    })
    form.mount()
    expect(form.getFieldValue('name')).toEqual('test')
  })

  it("should set a field's value", () => {
    const form = new FormApi({
      defaultValues: {
        name: 'test',
      },
    })
    form.mount()
    form.setFieldValue('name', 'other')

    expect(form.getFieldValue('name')).toEqual('other')
  })

  it("should be dirty after a field's value has been set", () => {
    const form = new FormApi({
      defaultValues: {
        name: 'test',
      },
    })
    form.mount()

    form.setFieldValue('name', 'other')

    expect(form.state.isDirty).toBe(true)
    expect(form.state.isPristine).toBe(false)
  })

  it('should be clean again after being reset from a dirty state', () => {
    const form = new FormApi({
      defaultValues: {
        name: 'test',
      },
    })
    form.mount()

    form.setFieldMeta('name', (meta) => ({
      ...meta,
      isDirty: true,
      isPristine: false,
    }))

    form.reset()

    expect(form.state.isDirty).toBe(false)
    expect(form.state.isPristine).toBe(true)
  })

  it("should push an array field's value", () => {
    const form = new FormApi({
      defaultValues: {
        names: ['test'],
      },
    })
    form.mount()
    form.pushFieldValue('names', 'other')

    expect(form.getFieldValue('names')).toStrictEqual(['test', 'other'])
  })

  it("should insert an array field's value as first element", () => {
    const form = new FormApi({
      defaultValues: {
        names: ['one', 'two', 'three'],
      },
    })
    form.mount()
    form.insertFieldValue('names', 0, 'other')

    expect(form.getFieldValue('names')).toStrictEqual([
      'other',
      'one',
      'two',
      'three',
    ])
  })

  it("should run onChange validation when pushing an array field's value", () => {
    const form = new FormApi({
      defaultValues: {
        names: ['test'],
      },
      validators: {
        onChange: ({ value }) =>
          value.names.length > 3 ? undefined : 'At least 3 names are required',
      },
    })
    form.mount()
    // Since validation runs through the field, a field must be mounted for that array
    const field = new FieldApi({ form, name: 'names' })
    field.mount()

    form.pushFieldValue('names', 'other')

    expect(form.state.errors).toStrictEqual(['At least 3 names are required'])
  })

  it("should insert an array field's value", () => {
    const form = new FormApi({
      defaultValues: {
        names: ['one', 'two', 'three'],
      },
    })
    form.mount()
    form.insertFieldValue('names', 1, 'other')

    expect(form.getFieldValue('names')).toStrictEqual([
      'one',
      'other',
      'two',
      'three',
    ])
  })

  it("should insert an array field's value at the end if the index is higher than the length", () => {
    const form = new FormApi({
      defaultValues: {
        names: ['one', 'two', 'three'],
      },
    })
    form.mount()
    form.insertFieldValue('names', 10, 'other')

    expect(form.getFieldValue('names')).toStrictEqual([
      'one',
      'two',
      'three',
      'other',
    ])
  })

  it("should replace an array field's value", () => {
    const form = new FormApi({
      defaultValues: {
        names: ['one', 'two', 'three'],
      },
    })
    form.mount()
    form.replaceFieldValue('names', 1, 'other')

    expect(form.getFieldValue('names')).toStrictEqual(['one', 'other', 'three'])
  })

  it("should do nothing when replacing an array field's value with an index that doesn't exist", () => {
    const form = new FormApi({
      defaultValues: {
        names: ['one', 'two', 'three'],
      },
    })
    form.mount()
    form.replaceFieldValue('names', 10, 'other')

    expect(form.getFieldValue('names')).toStrictEqual(['one', 'two', 'three'])
  })

  it("should run onChange validation when inserting an array field's value", () => {
    const form = new FormApi({
      defaultValues: {
        names: ['test'],
      },
      validators: {
        onChange: ({ value }) =>
          value.names.length > 3 ? undefined : 'At least 3 names are required',
      },
    })
    form.mount()
    // Since validation runs through the field, a field must be mounted for that array
    new FieldApi({ form, name: 'names' }).mount()

    form.insertFieldValue('names', 1, 'other')

    expect(form.state.errors).toStrictEqual(['At least 3 names are required'])
  })

  it("should shift meta (including errors) when inserting an array field's primitive value", async () => {
    const form = new FormApi({
      defaultValues: {
        names: ['one', 'two', 'three'],
      },
    })
    form.mount()

    new FieldApi({ form, name: 'names' }).mount()

    const field0 = new FieldApi({ form, name: 'names[0]' })
    field0.mount()

    const field1 = new FieldApi({
      form,
      name: 'names[1]',
      validators: {
        onChange: ({ value }) => value !== 'test' && 'Invalid value',
      },
    })
    field1.mount()

    const field2 = new FieldApi({
      form,
      name: 'names[2]',
      validators: {
        onChange: ({ value }) => value !== 'test' && 'Invalid value',
      },
    })
    field2.mount()

    const field3 = new FieldApi({ form, name: 'names[3]' })
    field3.mount()

    field0.handleChange('foo')
    expect(field0.state.meta.isDirty).toBe(true)

    field1.handleBlur()
    expect(field1.state.meta.isBlurred).toBe(true)

    field1.handleChange('other')
    expect(field1.state.meta.errors).toStrictEqual(['Invalid value'])

    await form.insertFieldValue('names', 1, 'test')

    // field0 meta didn't move on field1 as we inserted after it
    expect(field0.state.meta.isDirty).toBe(true)
    expect(field1.state.meta.isDirty).toBe(false)

    // field1 meta (isBlurred = true) moved on field2
    expect(field0.state.meta.isBlurred).toBe(false)
    expect(field1.state.meta.isBlurred).toBe(false)
    expect(field2.state.meta.isBlurred).toBe(true)
    expect(field3.state.meta.isBlurred).toBe(false)

    // field1 errors moved on field2
    expect(field0.state.meta.errors).toStrictEqual([])
    expect(field1.state.meta.errors).toStrictEqual([])
    expect(field2.state.meta.errors).toStrictEqual(['Invalid value'])
    expect(field3.state.meta.errors).toStrictEqual([])
  })

  it("should shift meta (including errors) when inserting an array field's primitive value, last element meta", async () => {
    const form = new FormApi({ defaultValues: { names: ['one'] } })
    form.mount()

    new FieldApi({ form, name: 'names' }).mount()

    const field0 = new FieldApi({
      form,
      name: 'names[0]',
      validators: {
        onBlur: ({ value }) => value !== 'test' && 'Invalid value',
      },
    })
    field0.mount()

    const field1 = new FieldApi({ form, name: 'names[1]' })
    field1.mount()

    field0.handleChange('foo')
    expect(field0.state.meta.isDirty).toBe(true)

    field0.handleBlur()
    expect(field0.state.meta.isBlurred).toBe(true)
    expect(field0.state.meta.errors).toStrictEqual(['Invalid value'])

    await form.insertFieldValue('names', 0, 'test')

    expect(field0.state.meta.isDirty).toBe(false)
    expect(field0.state.meta.isBlurred).toBe(false)
    expect(field0.state.meta.errors).toStrictEqual([])

    expect(field1.state.meta.isDirty).toBe(true)
    expect(field1.state.meta.isBlurred).toBe(true)
    expect(field1.state.meta.errors).toStrictEqual(['Invalid value'])
  })

  it("should shift meta (including errors) when inserting an array field's nested value", async () => {
    const form = new FormApi({
      defaultValues: {
        names: [{ first: 'test' }, { first: 'test2' }],
      },
    })
    form.mount()
    // Since validation runs through the field, a field must be mounted for that array
    new FieldApi({ form, name: 'names' }).mount()

    const field0 = new FieldApi({
      form,
      name: 'names[0].first',
      validators: {
        onBlur: ({ value }) => value !== 'test' && 'Invalid value',
      },
      defaultValue: 'other',
    })
    field0.mount()

    const field1 = new FieldApi({
      form,
      name: 'names[1].first',
      validators: {
        onBlur: ({ value }) => value !== 'test' && 'Invalid value',
      },
    })
    field1.mount()

    expect(field0.state.meta.errors).toStrictEqual([])
    expect(field0.state.meta.isBlurred).toBe(false)
    field0.handleBlur()
    expect(field0.state.meta.errors).toStrictEqual(['Invalid value'])
    expect(field0.state.meta.isBlurred).toBe(true)

    await form.insertFieldValue('names', 0, { first: 'test' })

    expect(field0.state.meta.errors).toStrictEqual([])
    expect(field0.state.meta.isBlurred).toBe(false)
    expect(field1.state.meta.errors).toStrictEqual(['Invalid value'])
    expect(field1.state.meta.isBlurred).toBe(true)
  })

  it('should shift meta of an array nested inside another array when inserting values', async () => {
    const form = new FormApi({
      defaultValues: {
        teams: [{ members: ['a', 'b'] }],
      },
    })
    form.mount()
    new FieldApi({ form, name: 'teams' }).mount()
    new FieldApi({ form, name: 'teams[0].members' }).mount()
    const member0 = new FieldApi({ form, name: 'teams[0].members[0]' })
    member0.mount()
    const member1 = new FieldApi({ form, name: 'teams[0].members[1]' })
    member1.mount()

    member0.handleBlur()

    expect(member0.state.meta.isBlurred).toBe(true)
    expect(member1.state.meta.isBlurred).toBe(false)

    await form.insertFieldValue('teams[0].members', 0, 'x')

    expect(form.getFieldValue('teams[0].members')).toStrictEqual([
      'x',
      'a',
      'b',
    ])
    // member0's meta moved onto member1 now
    expect(member0.state.meta.isBlurred).toBe(false)
    expect(member1.state.meta.isBlurred).toBe(true)
  })

  it("should validate all shifted fields when inserting an array field's value", async () => {
    const form = new FormApi({
      defaultValues: {
        names: [{ first: 'test' }, { first: 'test2' }],
      },
      validators: {
        onChange: ({ value }) =>
          value.names.length > 3 ? undefined : 'At least 3 names are required',
      },
    })
    form.mount()
    // Since validation runs through the field, a field must be mounted for that array
    new FieldApi({ form, name: 'names' }).mount()

    const field1 = new FieldApi({
      form,
      name: 'names[0].first',
      defaultValue: 'test',
      validators: {
        onChange: ({ value }) => value !== 'test' && 'Invalid value',
      },
    })
    field1.mount()

    expect(field1.state.meta.errors).toStrictEqual([])

    await form.replaceFieldValue('names', 0, { first: 'other' })

    expect(field1.state.meta.errors).toStrictEqual(['Invalid value'])
  })

  it("should remove an array field's value", () => {
    const form = new FormApi({
      defaultValues: {
        names: ['one', 'two', 'three'],
      },
    })
    form.mount()
    form.removeFieldValue('names', 1)

    expect(form.getFieldValue('names')).toStrictEqual(['one', 'three'])
  })

  it("should run onChange validation when removing an array field's value", () => {
    const form = new FormApi({
      defaultValues: {
        names: ['test'],
      },
      validators: {
        onChange: ({ value }) =>
          value.names.length > 1 ? undefined : 'At least 1 name is required',
      },
    })
    form.mount()
    // Since validation runs through the field, a field must be mounted for that array
    new FieldApi({ form, name: 'names' }).mount()

    form.removeFieldValue('names', 0)

    expect(form.state.errors).toStrictEqual(['At least 1 name is required'])
  })

  it("should validate following fields when removing an array field's value", async () => {
    const form = new FormApi({
      defaultValues: {
        names: ['test', 'test2', 'test3'],
      },
      validators: {
        onChange: ({ value }) =>
          value.names.length > 1 ? undefined : 'At least 1 name is required',
      },
    })
    form.mount()
    // Since validation runs through the field, a field must be mounted for that array
    new FieldApi({ form, name: 'names' }).mount()

    const field1 = new FieldApi({
      form,
      name: 'names[0]',
      defaultValue: 'test',
      validators: {
        onChange: ({ value }) => value !== 'test' && 'Invalid value',
      },
    })
    field1.mount()
    const field2 = new FieldApi({
      form,
      name: 'names[1]',
      defaultValue: 'test2',
      validators: {
        onChange: ({ value }) => value !== 'test2' && 'Invalid value',
      },
    })
    field2.mount()
    const field3 = new FieldApi({
      form,
      name: 'names[2]',
      defaultValue: 'test3',
      validators: {
        onChange: ({ value }) => value !== 'test3' && 'Invalid value',
      },
    })
    field3.mount()

    expect(field1.state.meta.errors).toStrictEqual([])
    expect(field2.state.meta.errors).toStrictEqual([])
    expect(field3.state.meta.errors).toStrictEqual([])

    await form.removeFieldValue('names', 1)

    expect(field1.state.meta.errors).toStrictEqual([])
    expect(field2.state.meta.errors).toStrictEqual(['Invalid value'])
    // This field does not exist anymore. Therefore, its validation should also not run
    expect(field3.state.meta.errors).toStrictEqual([])
  })

  it('should shift meta (nested) when removing array values', async () => {
    const form = new FormApi({
      defaultValues: {
        users: [
          { name: 'test', surname: 'test' },
          { name: 'test2', surname: 'test2' },
          { name: 'test3', surname: 'test3' },
        ],
      },
    })
    form.mount()
    new FieldApi({ form, name: 'users' }).mount()
    const field0Name = new FieldApi({ form, name: 'users[0].name' })
    field0Name.mount()
    const field0Surname = new FieldApi({ form, name: 'users[0].surname' })
    field0Surname.mount()
    const field1Name = new FieldApi({ form, name: 'users[1].name' })
    field1Name.mount()
    const field1Surname = new FieldApi({ form, name: 'users[1].surname' })
    field1Surname.mount()
    const field2Name = new FieldApi({ form, name: 'users[2].name' })
    field2Name.mount()
    const field2Surname = new FieldApi({ form, name: 'users[2].surname' })
    field2Surname.mount()

    expect(field0Name.state.meta.isBlurred).toBe(false)
    expect(field0Surname.state.meta.isBlurred).toBe(false)
    expect(field1Name.state.meta.isBlurred).toBe(false)
    expect(field1Surname.state.meta.isBlurred).toBe(false)
    expect(field2Name.state.meta.isBlurred).toBe(false)
    expect(field2Surname.state.meta.isBlurred).toBe(false)

    field0Name.handleBlur()
    field2Name.handleBlur()
    field2Surname.handleBlur()

    expect(field0Name.state.meta.isBlurred).toBe(true)
    expect(field0Surname.state.meta.isBlurred).toBe(false)
    expect(field1Name.state.meta.isBlurred).toBe(false)
    expect(field1Surname.state.meta.isBlurred).toBe(false)
    expect(field2Name.state.meta.isBlurred).toBe(true)
    expect(field2Surname.state.meta.isBlurred).toBe(true)

    await form.removeFieldValue('users', 1)

    expect(field0Name.state.meta.isBlurred).toBe(true)
    expect(field0Surname.state.meta.isBlurred).toBe(false)
    // field2's meta moved on field1 now
    expect(field1Name.state.meta.isBlurred).toBe(true)
    expect(field1Surname.state.meta.isBlurred).toBe(true)
  })

  it('should shift meta of an array nested inside another array when removing values', async () => {
    const form = new FormApi({
      defaultValues: {
        teams: [{ members: ['a', 'b', 'c'] }],
      },
    })
    form.mount()
    new FieldApi({ form, name: 'teams' }).mount()
    new FieldApi({ form, name: 'teams[0].members' }).mount()
    const member0 = new FieldApi({ form, name: 'teams[0].members[0]' })
    member0.mount()
    const member1 = new FieldApi({ form, name: 'teams[0].members[1]' })
    member1.mount()
    const member2 = new FieldApi({ form, name: 'teams[0].members[2]' })
    member2.mount()

    member2.handleBlur()

    expect(member0.state.meta.isBlurred).toBe(false)
    expect(member1.state.meta.isBlurred).toBe(false)
    expect(member2.state.meta.isBlurred).toBe(true)

    await form.removeFieldValue('teams[0].members', 0)

    expect(form.getFieldValue('teams[0].members')).toStrictEqual(['b', 'c'])
    // member2's meta moved onto member1 now
    expect(member0.state.meta.isBlurred).toBe(false)
    expect(member1.state.meta.isBlurred).toBe(true)
  })

  it("should swap an array field's value", () => {
    const form = new FormApi({
      defaultValues: {
        names: ['one', 'two', 'three'],
      },
    })
    form.mount()
    // Since validation runs through the field, a field must be mounted for that array
    new FieldApi({ form, name: 'names' }).mount()

    form.swapFieldValues('names', 1, 2)

    expect(form.getFieldValue('names')).toStrictEqual(['one', 'three', 'two'])
  })

  it("should run onChange validation when swapping an array field's value", () => {
    const form = new FormApi({
      defaultValues: {
        names: ['test', 'test2'],
      },
      validators: {
        onChange: ({ value }) =>
          value.names.length > 3 ? undefined : 'At least 3 names are required',
      },
    })
    form.mount()
    // Since validation runs through the field, a field must be mounted for that array
    new FieldApi({ form, name: 'names' }).mount()
    expect(form.state.errors).toStrictEqual([])

    form.swapFieldValues('names', 1, 2)

    expect(form.state.errors).toStrictEqual(['At least 3 names are required'])
  })

  it('should run validation on swapped fields', () => {
    const form = new FormApi({
      defaultValues: {
        names: ['test', 'test2'],
      },
      validators: {
        onChange: ({ value }) =>
          value.names.length > 3 ? undefined : 'At least 3 names are required',
      },
    })
    form.mount()
    // Since validation runs through the field, a field must be mounted for that array
    new FieldApi({ form, name: 'names' }).mount()

    const field1 = new FieldApi({
      form,
      name: 'names[0]',
      defaultValue: 'test',
      validators: {
        onChange: ({ value }) => value !== 'test' && 'Invalid value',
      },
    })
    field1.mount()

    const field2 = new FieldApi({
      form,
      name: 'names[1]',
      defaultValue: 'test2',
    })
    field2.mount()

    expect(field1.state.meta.errors).toStrictEqual([])
    expect(field2.state.meta.errors).toStrictEqual([])

    form.swapFieldValues('names', 0, 1)

    expect(field1.state.meta.errors).toStrictEqual(['Invalid value'])
    expect(field2.state.meta.errors).toStrictEqual([])
  })

  it('should swap meta when swapping array values', () => {
    const form = new FormApi({
      defaultValues: {
        names: ['one', 'two', 'three'],
      },
    })
    form.mount()
    // Since validation runs through the field, a field must be mounted for that array
    new FieldApi({ form, name: 'names' }).mount()

    const field0 = new FieldApi({ form, name: 'names[0]' })
    field0.mount()

    const field1 = new FieldApi({ form, name: 'names[1]' })
    field1.mount()

    const field2 = new FieldApi({ form, name: 'names[2]' })
    field2.mount()

    field1.handleBlur()
    field1.setErrorMap({ onSubmit: 'test' as never })

    expect(field0.state.meta.isBlurred).toBe(false)
    expect(field1.state.meta.isBlurred).toBe(true)
    expect(field2.state.meta.isBlurred).toBe(false)

    expect(field0.state.meta.errors).toStrictEqual([])
    expect(field1.state.meta.errors).toStrictEqual(['test'])
    expect(field2.state.meta.errors).toStrictEqual([])

    form.swapFieldValues('names', 1, 2)

    expect(form.getFieldValue('names')).toStrictEqual(['one', 'three', 'two'])

    expect(field0.state.meta.isBlurred).toBe(false)
    expect(field1.state.meta.isBlurred).toBe(false)
    expect(field2.state.meta.isBlurred).toBe(true)

    expect(field0.state.meta.errors).toStrictEqual([])
    expect(field1.state.meta.errors).toStrictEqual([])
    // field2 doesn't have any error since it has been revalidated after swap (but has no validator)
    expect(field2.state.meta.errors).toStrictEqual([])
  })

  it('should swap meta (nested) when swapping array values', () => {
    const form = new FormApi({
      defaultValues: {
        users: [
          { name: 'test', surname: 'test' },
          { name: 'test2', surname: 'test2' },
        ],
      },
    })
    form.mount()
    new FieldApi({ form, name: 'users' }).mount()

    const field0Name = new FieldApi({ form, name: 'users[0].name' })
    field0Name.mount()

    const field0Surname = new FieldApi({ form, name: 'users[0].surname' })
    field0Surname.mount()

    const field1Name = new FieldApi({ form, name: 'users[1].name' })
    field1Name.mount()

    const field1Surname = new FieldApi({ form, name: 'users[1].surname' })
    field1Surname.mount()

    field0Name.handleBlur()
    expect(field0Name.state.meta.isBlurred).toBe(true)
    expect(field0Surname.state.meta.isBlurred).toBe(false)
    expect(field1Name.state.meta.isBlurred).toBe(false)
    expect(field1Surname.state.meta.isBlurred).toBe(false)

    form.swapFieldValues('users', 0, 1)

    expect(form.getFieldValue('users')).toStrictEqual([
      { name: 'test2', surname: 'test2' },
      { name: 'test', surname: 'test' },
    ])

    expect(field0Name.state.meta.isBlurred).toBe(false)
    expect(field0Surname.state.meta.isBlurred).toBe(false)
    expect(field1Name.state.meta.isBlurred).toBe(true)
    expect(field1Surname.state.meta.isBlurred).toBe(false)
  })

  it("should move an array field's value", () => {
    const form = new FormApi({
      defaultValues: {
        names: ['one', 'two', 'three'],
      },
    })
    form.mount()
    form.moveFieldValues('names', 1, 2)

    expect(form.getFieldValue('names')).toStrictEqual(['one', 'three', 'two'])
  })

  it("should run onChange validation when moving an array field's value", () => {
    const form = new FormApi({
      defaultValues: {
        names: ['test', 'test2'],
      },
      validators: {
        onChange: ({ value }) =>
          value.names.length > 3 ? undefined : 'At least 3 names are required',
      },
    })
    form.mount()
    // Since validation runs through the field, a field must be mounted for that array
    new FieldApi({ form, name: 'names' }).mount()

    expect(form.state.errors).toStrictEqual([])
    form.moveFieldValues('names', 0, 1)

    expect(form.state.errors).toStrictEqual(['At least 3 names are required'])
  })

  it('should run validation on moved fields', () => {
    const form = new FormApi({
      defaultValues: {
        names: ['test', 'test2'],
      },
      validators: {
        onChange: ({ value }) =>
          value.names.length > 3 ? undefined : 'At least 3 names are required',
      },
    })
    form.mount()
    // Since validation runs through the field, a field must be mounted for that array
    new FieldApi({ form, name: 'names' }).mount()

    const field1 = new FieldApi({
      form,
      name: 'names[0]',
      defaultValue: 'test',
      validators: {
        onChange: ({ value }) => value !== 'test' && 'Invalid value',
      },
    })
    field1.mount()
    const field2 = new FieldApi({
      form,
      name: 'names[1]',
      defaultValue: 'test2',
    })
    field2.mount()

    expect(field1.state.meta.errors).toStrictEqual([])
    expect(field2.state.meta.errors).toStrictEqual([])

    form.swapFieldValues('names', 0, 1)

    expect(field1.state.meta.errors).toStrictEqual(['Invalid value'])
    expect(field2.state.meta.errors).toStrictEqual([])
  })

  it('should move meta (nested) when moving array values forward', () => {
    const form = new FormApi({
      defaultValues: {
        users: [
          { name: 'test', surname: 'test' },
          { name: 'test2', surname: 'test2' },
          { name: 'test3', surname: 'test3' },
        ],
      },
    })
    form.mount()
    new FieldApi({ form, name: 'users' }).mount()

    const field0Name = new FieldApi({ form, name: 'users[0].name' })
    field0Name.mount()

    const field0Surname = new FieldApi({ form, name: 'users[0].surname' })
    field0Surname.mount()

    const field1Name = new FieldApi({ form, name: 'users[1].name' })
    field1Name.mount()

    const field1Surname = new FieldApi({ form, name: 'users[1].surname' })
    field1Surname.mount()

    const field2Name = new FieldApi({ form, name: 'users[2].name' })
    field2Name.mount()

    const field2Surname = new FieldApi({ form, name: 'users[2].surname' })
    field2Surname.mount()

    field0Name.handleBlur()
    expect(field0Name.state.meta.isBlurred).toBe(true)
    expect(field0Surname.state.meta.isBlurred).toBe(false)
    expect(field1Name.state.meta.isBlurred).toBe(false)
    expect(field1Surname.state.meta.isBlurred).toBe(false)
    expect(field2Name.state.meta.isBlurred).toBe(false)
    expect(field2Surname.state.meta.isBlurred).toBe(false)

    form.moveFieldValues('users', 0, 2)

    expect(form.getFieldValue('users')).toStrictEqual([
      { name: 'test2', surname: 'test2' },
      { name: 'test3', surname: 'test3' },
      { name: 'test', surname: 'test' },
    ])

    expect(field0Name.state.meta.isBlurred).toBe(false)
    expect(field0Surname.state.meta.isBlurred).toBe(false)
    expect(field1Name.state.meta.isBlurred).toBe(false)
    expect(field1Surname.state.meta.isBlurred).toBe(false)
    expect(field2Name.state.meta.isBlurred).toBe(true)
    expect(field2Surname.state.meta.isBlurred).toBe(false)
  })

  it('should move meta (nested) when moving array values backward', () => {
    const form = new FormApi({
      defaultValues: {
        users: [
          { name: 'test', surname: 'test' },
          { name: 'test2', surname: 'test2' },
          { name: 'test3', surname: 'test3' },
        ],
      },
    })
    form.mount()
    new FieldApi({ form, name: 'users' }).mount()

    const field0Name = new FieldApi({ form, name: 'users[0].name' })
    field0Name.mount()

    const field0Surname = new FieldApi({ form, name: 'users[0].surname' })
    field0Surname.mount()

    const field1Name = new FieldApi({ form, name: 'users[1].name' })
    field1Name.mount()

    const field1Surname = new FieldApi({ form, name: 'users[1].surname' })
    field1Surname.mount()

    const field2Name = new FieldApi({ form, name: 'users[2].name' })
    field2Name.mount()

    const field2Surname = new FieldApi({ form, name: 'users[2].surname' })
    field2Surname.mount()

    field1Name.handleBlur()
    field2Name.handleBlur()

    expect(field0Name.state.meta.isBlurred).toBe(false)
    expect(field0Surname.state.meta.isBlurred).toBe(false)
    expect(field1Name.state.meta.isBlurred).toBe(true)
    expect(field1Surname.state.meta.isBlurred).toBe(false)
    expect(field2Name.state.meta.isBlurred).toBe(true)
    expect(field2Surname.state.meta.isBlurred).toBe(false)

    form.moveFieldValues('users', 2, 0)

    expect(form.getFieldValue('users')).toStrictEqual([
      { name: 'test3', surname: 'test3' },
      { name: 'test', surname: 'test' },
      { name: 'test2', surname: 'test2' },
    ])

    expect(field0Name.state.meta.isBlurred).toBe(true)
    expect(field0Surname.state.meta.isBlurred).toBe(false)
    expect(field1Name.state.meta.isBlurred).toBe(false)
    expect(field1Surname.state.meta.isBlurred).toBe(false)
    expect(field2Name.state.meta.isBlurred).toBe(true)
    expect(field2Surname.state.meta.isBlurred).toBe(false)
  })

  it('should shift meta of an array nested inside another array when moving values', () => {
    const form = new FormApi({
      defaultValues: {
        teams: [{ members: ['a', 'b', 'c'] }],
      },
    })
    form.mount()
    new FieldApi({ form, name: 'teams' }).mount()
    new FieldApi({ form, name: 'teams[0].members' }).mount()
    const member0 = new FieldApi({ form, name: 'teams[0].members[0]' })
    member0.mount()
    const member1 = new FieldApi({ form, name: 'teams[0].members[1]' })
    member1.mount()
    const member2 = new FieldApi({ form, name: 'teams[0].members[2]' })
    member2.mount()

    member0.handleBlur()
    member1.handleBlur()

    expect(member0.state.meta.isBlurred).toBe(true)
    expect(member1.state.meta.isBlurred).toBe(true)
    expect(member2.state.meta.isBlurred).toBe(false)

    // Forward: 'a' moves to the end, 'b' and 'c' shift up
    form.moveFieldValues('teams[0].members', 0, 2)

    expect(form.getFieldValue('teams[0].members')).toStrictEqual([
      'b',
      'c',
      'a',
    ])
    expect(member0.state.meta.isBlurred).toBe(true)
    expect(member1.state.meta.isBlurred).toBe(false)
    expect(member2.state.meta.isBlurred).toBe(true)

    // Backward: 'a' moves back to the start, 'b' and 'c' shift down
    form.moveFieldValues('teams[0].members', 2, 0)

    expect(form.getFieldValue('teams[0].members')).toStrictEqual([
      'a',
      'b',
      'c',
    ])
    expect(member0.state.meta.isBlurred).toBe(true)
    expect(member1.state.meta.isBlurred).toBe(true)
    expect(member2.state.meta.isBlurred).toBe(false)
  })

  it('should preserve array default values when manipulating array values', () => {
    const defaultValues = {
      names: ['one', 'two', 'three'],
    }
    const form = new FormApi({
      defaultValues,
    })
    form.mount()
    form.pushFieldValue('names', 'four')
    expect(form.options.defaultValues?.names).toStrictEqual(defaultValues.names)

    form.reset()
    form.insertFieldValue('names', 0, 'other')
    expect(form.options.defaultValues?.names).toStrictEqual(defaultValues.names)

    form.reset()
    form.replaceFieldValue('names', 1, 'other')
    expect(form.options.defaultValues?.names).toStrictEqual(defaultValues.names)

    form.reset()
    form.removeFieldValue('names', 1)
    expect(form.options.defaultValues?.names).toStrictEqual(defaultValues.names)

    form.reset()
    form.swapFieldValues('names', 1, 2)
    expect(form.options.defaultValues?.names).toStrictEqual(defaultValues.names)

    form.reset()
    form.moveFieldValues('names', 1, 2)
    expect(form.options.defaultValues?.names).toStrictEqual(defaultValues.names)

    form.reset()
    form.clearFieldValues('names')
    expect(form.options.defaultValues?.names).toStrictEqual(defaultValues.names)
  })

  it('should handle fields inside an array', async () => {
    interface Employee {
      firstName: string
    }
    interface Form {
      employees: Partial<Employee>[]
    }

    const form = new FormApi({
      defaultValues: {} as Form,
    })

    form.mount()

    const field = new FieldApi({
      form,
      name: 'employees',
      defaultValue: [],
    })

    field.mount()

    const fieldInArray = new FieldApi({
      form,
      name: `employees[0].firstName`,
      defaultValue: 'Darcy',
    })
    fieldInArray.mount()
    expect(field.state.value.length).toBe(1)
    expect(fieldInArray.getValue()).toBe('Darcy')
  })

  it('should handle deleting fields in an array', async () => {
    interface Employee {
      firstName: string
    }
    interface Form {
      employees: Partial<Employee>[]
    }

    const form = new FormApi({
      defaultValues: {} as Form,
    })
    form.mount()
    const field = new FieldApi({
      form,
      name: 'employees',
      defaultValue: [],
    })

    field.mount()

    const fieldInArray = new FieldApi({
      form,
      name: `employees[0].firstName`,
      defaultValue: 'Darcy',
    })
    fieldInArray.mount()
    form.deleteField(`employees[0].firstName`)
    expect(field.state.value.length).toBe(1)
    expect(Object.keys(field.state.value[0]!).length).toBe(0)
  })

  it('should not wipe values when updating', () => {
    const form = new FormApi({
      defaultValues: {
        name: 'test',
      },
    })
    form.mount()
    form.setFieldValue('name', 'other')

    expect(form.getFieldValue('name')).toEqual('other')

    form.update()

    expect(form.getFieldValue('name')).toEqual('other')
  })

  it('should wipe default values when not touched', () => {
    const form = new FormApi({
      defaultValues: {
        name: 'test',
      },
    })
    form.mount()
    expect(form.getFieldValue('name')).toEqual('test')

    form.update({
      defaultValues: {
        name: 'other',
      },
    })

    expect(form.getFieldValue('name')).toEqual('other')
  })

  it('should not wipe default values when touched', () => {
    const form = new FormApi({
      defaultValues: {
        name: 'one',
      },
    })
    form.mount()
    expect(form.getFieldValue('name')).toEqual('one')

    form.setFieldValue('name', 'two')

    form.update({
      defaultValues: {
        name: 'three',
      },
    })

    expect(form.getFieldValue('name')).toEqual('two')
  })

  it('should delete field from the form', () => {
    const form = new FormApi({
      defaultValues: {
        names: 'kittu',
        age: 4,
      },
    })
    form.mount()
    form.deleteField('names')

    expect(form.getFieldValue('age')).toStrictEqual(4)
    expect(form.getFieldValue('names')).toStrictEqual(undefined)
    expect(form.getFieldMeta('names')).toStrictEqual(undefined)
  })

  it("form's valid state should be work fine", () => {
    const form = new FormApi({
      defaultValues: {
        name: '',
      },
    })

    const field = new FieldApi({
      form,
      name: 'name',
      validators: {
        onChange: ({ value }) => (value.length > 0 ? undefined : 'required'),
      },
    })

    form.mount()

    field.mount()

    field.handleChange('one')

    expect(form.state.isFieldsValid).toEqual(true)
    expect(form.state.canSubmit).toEqual(true)

    field.handleChange('')

    expect(form.state.isFieldsValid).toEqual(false)
    expect(form.state.canSubmit).toEqual(false)

    field.handleChange('two')

    expect(form.state.isFieldsValid).toEqual(true)
    expect(form.state.canSubmit).toEqual(true)
  })

  it('should run validation onChange', () => {
    const form = new FormApi({
      defaultValues: {
        name: 'test',
      },
      validators: {
        onChange: ({ value }) => {
          if (value.name === 'other') return 'Please enter a different value'
          return
        },
      },
    })

    const field = new FieldApi({
      form,
      name: 'name',
    })
    form.mount()
    field.mount()

    expect(form.state.errors.length).toBe(0)
    field.setValue('other')
    expect(form.state.errors).toContain('Please enter a different value')
    expect(form.state.errorMap).toMatchObject({
      onChange: 'Please enter a different value',
    })
  })

  it('should run async validation onChange', async () => {
    vi.useFakeTimers()

    const form = new FormApi({
      defaultValues: {
        name: 'test',
      },
      validators: {
        onChangeAsync: async ({ value }) => {
          await sleep(1000)
          if (value.name === 'other') return 'Please enter a different value'
          return
        },
      },
    })
    const field = new FieldApi({
      form,
      name: 'name',
    })
    form.mount()

    field.mount()

    expect(form.state.errors.length).toBe(0)
    field.setValue('other')
    await vi.runAllTimersAsync()
    expect(form.state.errors).toContain('Please enter a different value')
    expect(form.state.errorMap).toMatchObject({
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
      validators: {
        onChangeAsyncDebounceMs: 1000,
        onChangeAsync: async ({ value }) => {
          await sleepMock(1000)
          if (value.name === 'other') return 'Please enter a different value'
          return
        },
      },
    })
    const field = new FieldApi({
      form,
      name: 'name',
    })
    form.mount()

    field.mount()

    expect(form.state.errors.length).toBe(0)
    field.setValue('other')
    field.setValue('other', {
      dontUpdateMeta: true,
    })
    await vi.runAllTimersAsync()
    // sleepMock will have been called 2 times without onChangeAsyncDebounceMs
    expect(sleepMock).toHaveBeenCalledTimes(1)
    expect(form.state.errors).toContain('Please enter a different value')
    expect(form.state.errorMap).toMatchObject({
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
      asyncDebounceMs: 1000,
      validators: {
        onChangeAsync: async ({ value }) => {
          await sleepMock(1000)
          if (value.name === 'other') return 'Please enter a different value'
          return
        },
      },
    })
    const field = new FieldApi({
      form,
      name: 'name',
    })

    form.mount()
    field.mount()

    expect(form.state.errors.length).toBe(0)
    field.setValue('other')
    field.setValue('other', {
      dontUpdateMeta: true,
    })
    await vi.runAllTimersAsync()
    // sleepMock will have been called 2 times without asyncDebounceMs
    expect(sleepMock).toHaveBeenCalledTimes(1)
    expect(form.state.errors).toContain('Please enter a different value')
    expect(form.state.errorMap).toMatchObject({
      onChange: 'Please enter a different value',
    })
  })

  it('should run validation onBlur', () => {
    const form = new FormApi({
      defaultValues: {
        name: 'other',
      },
      validators: {
        onBlur: ({ value }) => {
          if (value.name === 'other') return 'Please enter a different value'
          return
        },
      },
    })
    const field = new FieldApi({
      form,
      name: 'name',
    })

    form.mount()
    field.mount()

    field.setValue('other')
    field.validate('blur')
    expect(form.state.errors).toContain('Please enter a different value')
    expect(form.state.errorMap).toMatchObject({
      onBlur: 'Please enter a different value',
    })
  })

  it('should clear a form-level onBlur field error when the field value changes', () => {
    const form = new FormApi({
      defaultValues: {
        firstName: '',
      },
      validators: {
        onBlur: ({ value }) =>
          value.firstName
            ? undefined
            : { fields: { firstName: 'First name is required' } },
      },
    })

    form.mount()
    const field = new FieldApi({
      form,
      name: 'firstName',
    })
    field.mount()

    field.handleBlur()
    expect(field.state.meta.errorMap.onBlur).toBe('First name is required')
    expect(form.state.canSubmit).toBe(false)

    field.handleChange('John')

    expect(field.state.meta.errorMap.onBlur).toBeUndefined()
    expect(field.state.meta.errorSourceMap.onBlur).toBeUndefined()
    expect(field.state.meta.errors).toStrictEqual([])
    expect(form.state.canSubmit).toBe(true)
  })

  it('should clear a form-level onBlur error when the field value changes', () => {
    const form = new FormApi({
      defaultValues: {
        name: 'other',
      },
      validators: {
        onBlur: ({ value }) =>
          value.name === 'other' ? 'Please enter a different value' : undefined,
      },
    })

    form.mount()
    const field = new FieldApi({
      form,
      name: 'name',
    })
    field.mount()

    field.handleBlur()
    expect(form.state.errorMap.onBlur).toBe('Please enter a different value')

    field.handleChange('valid')

    expect(form.state.errorMap.onBlur).toBeUndefined()
    expect(form.state.errors).toStrictEqual([])
    expect(form.state.canSubmit).toBe(true)
  })

  it('should run async validation onBlur', async () => {
    vi.useFakeTimers()

    const form = new FormApi({
      defaultValues: {
        name: 'test',
      },
      validators: {
        onBlurAsync: async ({ value }) => {
          await sleep(1000)
          if (value.name === 'other') return 'Please enter a different value'
          return
        },
      },
    })
    const field = new FieldApi({
      form,
      name: 'name',
    })

    form.mount()
    field.mount()
    expect(form.state.errors.length).toBe(0)
    field.setValue('other')
    field.validate('blur')
    await vi.runAllTimersAsync()
    expect(form.state.errors).toContain('Please enter a different value')
    expect(form.state.errorMap).toMatchObject({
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
      validators: {
        onBlurAsyncDebounceMs: 1000,
        onBlurAsync: async ({ value }) => {
          await sleepMock(10)
          if (value.name === 'other') return 'Please enter a different value'
          return
        },
      },
    })
    const field = new FieldApi({
      form,
      name: 'name',
    })

    form.mount()
    field.mount()

    expect(form.state.errors.length).toBe(0)
    field.setValue('other')
    field.validate('blur')
    field.validate('blur')
    await vi.runAllTimersAsync()
    // sleepMock will have been called 2 times without onBlurAsyncDebounceMs
    expect(sleepMock).toHaveBeenCalledTimes(1)
    expect(form.state.errors).toContain('Please enter a different value')
    expect(form.state.errorMap).toMatchObject({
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
      asyncDebounceMs: 1000,
      validators: {
        onBlurAsync: async ({ value }) => {
          await sleepMock(10)
          if (value.name === 'other') return 'Please enter a different value'
          return
        },
      },
    })
    const field = new FieldApi({
      form,
      name: 'name',
    })

    form.mount()
    field.mount()

    expect(form.state.errors.length).toBe(0)
    field.setValue('other')
    field.validate('blur')
    field.validate('blur')
    await vi.runAllTimersAsync()
    // sleepMock will have been called 2 times without asyncDebounceMs
    expect(sleepMock).toHaveBeenCalledTimes(1)
    expect(form.state.errors).toContain('Please enter a different value')
    expect(form.state.errorMap).toMatchObject({
      onBlur: 'Please enter a different value',
    })
  })

  it('should contain multiple errors when running validation onBlur and onChange', () => {
    const form = new FormApi({
      defaultValues: {
        name: 'other',
      },
      validators: {
        onBlur: ({ value }) => {
          if (value.name === 'other') return 'Please enter a different value'
          return
        },
        onChange: ({ value }) => {
          if (value.name === 'other') return 'Please enter a different value'
          return
        },
      },
    })
    const field = new FieldApi({
      form,
      name: 'name',
    })

    form.mount()
    field.mount()

    field.setValue('other')
    field.validate('blur')
    expect(form.state.errors).toStrictEqual([
      'Please enter a different value',
      'Please enter a different value',
    ])
    expect(form.state.errorMap).toEqual({
      onBlur: 'Please enter a different value',
      onChange: 'Please enter a different value',
    })
  })

  it('should return all errors', () => {
    const form = new FormApi({
      defaultValues: {
        name: 'other',
        age: 'hi',
      },
      validators: {
        onChange: ({ value }) => {
          if (value.name === 'other') return 'onChange - form'
          return
        },
        onMount: ({ value }) => {
          if (value.name === 'other') return 'onMount - form'
          return
        },
      },
    })
    const field = new FieldApi({
      form,
      name: 'name',
      validators: {
        onChange: ({ value }) => {
          if (value === 'other') {
            return 'onChange - field'
          }
          return
        },
      },
    })

    form.mount()
    field.mount()
    expect(form.getAllErrors()).toEqual({
      fields: {},
      form: {
        errors: ['onMount - form'],
        errorMap: { onMount: 'onMount - form' },
      },
    })

    field.setValue('other')
    expect(form.getAllErrors()).toEqual({
      fields: {
        name: {
          errors: ['onChange - field'],
          errorMap: { onChange: 'onChange - field' },
        },
      },
      form: {
        errors: ['onChange - form'],
        errorMap: { onChange: 'onChange - form' },
      },
    })
  })

  it('should reset onChange errors when the issue is resolved', () => {
    const form = new FormApi({
      defaultValues: {
        name: 'other',
      },
      validators: {
        onChange: ({ value }) => {
          if (value.name === 'other') return 'Please enter a different value'
          return
        },
      },
    })
    const field = new FieldApi({
      form,
      name: 'name',
    })

    form.mount()
    field.mount()

    field.setValue('other')
    expect(form.state.errors).toStrictEqual(['Please enter a different value'])
    expect(form.state.errorMap).toEqual({
      onChange: 'Please enter a different value',
    })
    field.setValue('test')
    expect(form.state.errors).toStrictEqual([])
    expect(form.state.errorMap).toEqual({})
  })

  it('should return error onMount', () => {
    const form = new FormApi({
      defaultValues: {
        name: 'other',
      },
      validators: {
        onMount: ({ value }) => {
          if (value.name === 'other') return 'Please enter a different value'
          return
        },
      },
    })
    const field = new FieldApi({
      form,
      name: 'name',
    })

    form.mount()
    field.mount()

    expect(form.state.errors).toStrictEqual(['Please enter a different value'])
    expect(form.state.errorMap).toEqual({
      onMount: 'Please enter a different value',
    })
  })

  it('should remove onMount error when the form is touched', () => {
    const form = new FormApi({
      defaultValues: {
        name: 'other',
      },
      validators: {
        onMount: ({ value }) => {
          if (value.name === 'other') return 'Please enter a different value'
          return
        },
      },
    })
    const field = new FieldApi({
      form,
      name: 'name',
    })

    form.mount()
    field.mount()

    expect(form.state.errors).toStrictEqual(['Please enter a different value'])
    expect(form.state.errorMap).toEqual({
      onMount: 'Please enter a different value',
    })

    form.setFieldValue('name', 'test')
    expect(form.state.errors).toStrictEqual([])
  })

  it('should validate fields during submit', async () => {
    const form = new FormApi({
      defaultValues: {
        firstName: '',
        lastName: '',
      },
    })
    form.mount()

    const field = new FieldApi({
      form,
      name: 'firstName',
      validators: {
        onChange: ({ value }) =>
          value.length > 0 ? undefined : 'first name is required',
      },
    })

    const lastNameField = new FieldApi({
      form,
      name: 'lastName',
      validators: {
        onChange: ({ value }) =>
          value.length > 0 ? undefined : 'last name is required',
      },
    })

    field.mount()
    lastNameField.mount()

    await form.handleSubmit()
    expect(form.state.isFieldsValid).toEqual(false)
    expect(form.state.canSubmit).toEqual(false)
    expect(form.state.fieldMeta['firstName']!.errors).toEqual([
      'first name is required',
    ])
    expect(form.state.fieldMeta['lastName']!.errors).toEqual([
      'last name is required',
    ])
  })

  it('should validate optional object fields during submit', async () => {
    const form = new FormApi({
      defaultValues: {
        person: null,
      } as { person: { firstName: string; lastName: string } | null },
    })
    form.mount()
    const field = new FieldApi({
      form,
      name: 'person.firstName',
      validators: {
        onChange: ({ value }) =>
          value && value.length > 0 ? undefined : 'first name is required',
      },
    })

    const lastNameField = new FieldApi({
      form,
      name: 'person.lastName',
      validators: {
        onChange: ({ value }) =>
          value && value.length > 0 ? undefined : 'last name is required',
      },
    })

    field.mount()
    lastNameField.mount()

    await form.handleSubmit()
    expect(form.state.isFieldsValid).toEqual(false)
    expect(form.state.canSubmit).toEqual(false)
    expect(form.state.fieldMeta['person.firstName']!.errors).toEqual([
      'first name is required',
    ])
    expect(form.state.fieldMeta['person.lastName']!.errors).toEqual([
      'last name is required',
    ])
  })

  it('should run all types of validation on fields during submit', async () => {
    const form = new FormApi({
      defaultValues: {
        firstName: '',
        lastName: '',
      },
    })
    form.mount()
    const field = new FieldApi({
      form,
      name: 'firstName',
      validators: {
        onChange: ({ value }) =>
          value.length > 0 ? undefined : 'first name is required',
        onBlur: ({ value }) =>
          value.length > 3
            ? undefined
            : 'first name must be longer than 3 characters',
      },
    })

    field.mount()

    await form.handleSubmit()
    expect(form.state.isFieldsValid).toEqual(false)
    expect(form.state.canSubmit).toEqual(false)
    expect(form.state.fieldMeta['firstName']!.errors).toEqual([
      'first name is required',
      'first name must be longer than 3 characters',
    ])
  })

  it('should run form submit validation once during submit, not once per field', async () => {
    const formSubmit = vi.fn().mockReturnValue(false)

    const form = new FormApi({
      defaultValues: {
        firstName: '',
        lastName: '',
        age: 0,
      },
      validators: {
        onSubmit: formSubmit,
      },
    })
    form.mount()

    new FieldApi({ form, name: 'firstName' }).mount()
    new FieldApi({ form, name: 'lastName' }).mount()
    new FieldApi({ form, name: 'age' }).mount()

    await form.handleSubmit()

    expect(formSubmit).toHaveBeenCalledOnce()
  })

  it('should run form async submit validation once during submit', async () => {
    vi.useFakeTimers()
    const formSubmit = vi.fn()
    const fieldChangeValidator = vi
      .fn()
      .mockImplementation(async ({ value }) => {
        await sleep(1000)
        return value.length > 0 ? undefined : 'first name is required'
      })

    const form = new FormApi({
      defaultValues: {
        firstName: '',
        lastName: '',
      },
      validators: {
        onSubmitAsync: formSubmit,
      },
    })
    form.mount()
    const field = new FieldApi({
      form,
      name: 'firstName',
      validators: {
        onChangeAsync: fieldChangeValidator,
      },
    })

    field.mount()
    field.handleChange('test')

    await vi.runAllTimersAsync()
    expect(fieldChangeValidator).toHaveBeenCalledOnce()

    form.handleSubmit()
    await vi.runAllTimersAsync()

    expect(form.state.isFieldsValid).toEqual(true)
    expect(form.state.isValid).toEqual(true)
    expect(form.state.canSubmit).toEqual(true)

    expect(fieldChangeValidator).toHaveBeenCalledTimes(2)
    expect(formSubmit).toHaveBeenCalledOnce()
  })

  it('should create field meta from form async submit validation errors', async () => {
    vi.useFakeTimers()

    const form = new FormApi({
      defaultValues: {
        age: 0,
      },
      validators: {
        onSubmitAsync: async ({ value }) => {
          await sleep(1)
          return value.age > 0
            ? undefined
            : { fields: { age: 'age must be greater than 0' } }
        },
      },
      asyncDebounceMs: 1,
    })

    form.mount()

    expect(form.state.fieldMeta.age).toBeUndefined()

    form.handleSubmit()
    await vi.runAllTimersAsync()

    expect(form.state.fieldMeta.age).toBeDefined()
    expect(form.state.fieldMeta.age?.errorMap.onSubmit).toBe(
      'age must be greater than 0',
    )
  })

  it('should run field-level onBlur validators on re-submission to clear stale errors', async () => {
    // Regression: stale onBlur errors could prevent re-submission because
    // canSubmit became false and _handleSubmit returned early before running
    // validateAllFields, which would have re-evaluated and cleared the error.
    // See: https://github.com/TanStack/form/issues/2034
    const onSubmit = vi.fn()
    const onSubmitInvalid = vi.fn()

    const form = new FormApi({
      defaultValues: { type: 'PIN', pin: '' },
      onSubmit,
      onSubmitInvalid,
    })
    form.mount()

    // PIN field with an onBlur validator that is only required when type === 'PIN'
    const pinField = new FieldApi({
      form,
      name: 'pin',
      validators: {
        onBlur: ({ value }) =>
          form.getFieldValue('type') === 'PIN' && !value
            ? 'PIN is required'
            : undefined,
      },
    })
    pinField.mount()

    // Simulate user touching and blurring the PIN field while type is 'PIN'
    pinField.handleBlur()
    expect(pinField.state.meta.errorMap.onBlur).toBe('PIN is required')

    // First submit: form is invalid, onSubmitInvalid is called
    await form.handleSubmit()
    expect(onSubmitInvalid).toHaveBeenCalledTimes(1)
    expect(onSubmit).not.toHaveBeenCalled()

    // User switches type to 'Card' — PIN is no longer required
    form.setFieldValue('type', 'Card')

    // Second submit: the onBlur error is stale (PIN field still has it), but
    // re-running validators on submit should clear it since type !== 'PIN'
    await form.handleSubmit()
    expect(onSubmit).toHaveBeenCalledTimes(1)
    expect(onSubmitInvalid).toHaveBeenCalledTimes(1) // not called again
  })

  it('should run all types of async validation on fields during submit', async () => {
    vi.useFakeTimers()

    const form = new FormApi({
      defaultValues: {
        firstName: '',
        lastName: '',
      },
    })
    form.mount()
    const field = new FieldApi({
      form,
      name: 'firstName',
      validators: {
        onChangeAsync: async ({ value }) => {
          await sleep(1000)
          return value.length > 0 ? undefined : 'first name is required'
        },
        onBlurAsync: async ({ value }) => {
          await sleep(1000)
          return value.length > 3
            ? undefined
            : 'first name must be longer than 3 characters'
        },
      },
    })

    field.mount()

    form.handleSubmit()
    expect(form.state.isFieldsValid).toEqual(true)
    await vi.runAllTimersAsync()
    expect(form.state.isFieldsValid).toEqual(false)
    expect(form.state.canSubmit).toEqual(false)
    expect(form.state.fieldMeta['firstName']!.errorMap).toEqual({
      onChange: 'first name is required',
      onBlur: 'first name must be longer than 3 characters',
    })
  })

  it('should clear onSubmit error when a valid value is entered', async () => {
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
    expect(form.state.isFieldsValid).toEqual(false)
    expect(form.state.canSubmit).toEqual(false)
    expect(form.state.fieldMeta['firstName']!.errorMap['onSubmit']).toEqual(
      'first name is required',
    )
    field.handleChange('test')
    expect(form.state.isFieldsValid).toEqual(true)
    expect(form.state.canSubmit).toEqual(true)
    expect(
      form.state.fieldMeta['firstName']!.errorMap['onSubmit'],
    ).toBeUndefined()
  })

  it('should validate all fields consistently - field level onChange validators', async () => {
    const form = new FormApi({
      defaultValues: {
        firstName: '',
        lastName: '',
      },
    })

    const field = new FieldApi({
      form,
      name: 'firstName',
      validators: {
        onChange: ({ value }) => (value.length > 0 ? undefined : 'is required'),
      },
    })

    form.mount()
    field.mount()

    await form.validateAllFields('change')
    expect(field.getMeta().errorMap.onChange).toEqual('is required')
  })

  it('should validate all fields consistently - field level onSubmit validators', async () => {
    const form = new FormApi({
      defaultValues: {
        firstName: '',
        lastName: '',
      },
    })

    const field = new FieldApi({
      form,
      name: 'firstName',
      validators: {
        onSubmit: ({ value }) => (value.length > 0 ? undefined : 'is required'),
      },
    })

    form.mount()
    field.mount()

    await form.validateAllFields('submit')
    expect(field.getMeta().errorMap.onSubmit).toEqual('is required')
  })

  it('should validate a single field consistently if touched', async () => {
    const form = new FormApi({
      defaultValues: {
        firstName: '',
        lastName: '',
      },
    })

    const field = new FieldApi({
      form,
      name: 'firstName',
      validators: {
        onChange: ({ value }) =>
          value.length > 0 ? undefined : 'first name is required',
      },
      defaultMeta: {
        isTouched: true,
      },
    })

    form.mount()
    field.mount()

    await form.validateField('firstName', 'change')
    expect(field.getMeta().errorMap.onChange).toEqual('first name is required')
    await form.validateField('firstName', 'change')
    expect(field.getMeta().errorMap.onChange).toEqual('first name is required')
  })

  it('should show onSubmit errors', async () => {
    const form = new FormApi({
      defaultValues: {
        firstName: '',
      },
      validators: {
        onSubmit: ({ value }) =>
          value.firstName.length > 0 ? undefined : 'first name is required',
      },
    })

    form.mount()

    const field = new FieldApi({
      form,
      name: 'firstName',
    })

    field.mount()

    await form.handleSubmit()
    expect(form.state.errors).toStrictEqual(['first name is required'])
  })

  it('should run onChange validation during submit', async () => {
    const form = new FormApi({
      defaultValues: {
        firstName: '',
      },
      validators: {
        onChange: ({ value }) =>
          value.firstName.length > 0 ? undefined : 'first name is required',
      },
    })
    form.mount()
    const field = new FieldApi({
      form,
      name: 'firstName',
    })

    field.mount()

    await form.handleSubmit()
    expect(form.state.errors).toStrictEqual(['first name is required'])
  })

  it('should run the form listener onSubmit', async () => {
    let triggered!: string
    const form = new FormApi({
      defaultValues: {
        name: 'test',
      },
      listeners: {
        onSubmit: ({ formApi }) => {
          triggered = formApi.state.values.name
        },
      },
    })

    form.mount()
    await form.handleSubmit()

    expect(triggered).toStrictEqual('test')
  })

  it('should run the form listener onMount', async () => {
    let triggered!: string
    const form = new FormApi({
      defaultValues: {
        name: 'test',
      },
      listeners: {
        onMount: ({ formApi }) => {
          triggered = formApi.state.values.name
        },
      },
    })

    form.mount()

    expect(triggered).toStrictEqual('test')
  })

  it('should run the form listener onChange', async () => {
    let fieldApiCheck!: AnyFieldApi
    let formApiCheck!: AnyFormApi

    const form = new FormApi({
      defaultValues: {
        name: '',
      },
      listeners: {
        onChange: ({ fieldApi, formApi }) => {
          fieldApiCheck = fieldApi

          formApiCheck = formApi as any
        },
      },
    })
    form.mount()

    const field = new FieldApi({
      form,
      name: 'name',
    })
    field.mount()
    field.setValue('newTest')

    expect(fieldApiCheck.state.value).toStrictEqual('newTest')
    expect(formApiCheck.state.values.name).toStrictEqual('newTest')
  })

  it('should run the form listener onChange when the field array is changed', () => {
    let arr!: any

    const form = new FormApi({
      defaultValues: {
        items: ['one', 'two'],
        age: 0,
      },
      listeners: {
        onChange: ({ fieldApi }) => {
          arr = fieldApi.state.value
        },
      },
    })
    form.mount()

    const field = new FieldApi({
      form,
      name: 'items',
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
  })

  it('should debounce onChange listener', async () => {
    vi.useFakeTimers()
    const onChangeMock = vi.fn()

    const form = new FormApi({
      defaultValues: {
        name: '',
      },
      listeners: {
        onChange: onChangeMock,
        onChangeDebounceMs: 500,
      },
    })
    form.mount()

    const field = new FieldApi({
      form,
      name: 'name',
    })
    field.mount()

    field.handleChange('first')
    field.handleChange('second')
    expect(onChangeMock).not.toHaveBeenCalled()

    await vi.advanceTimersByTimeAsync(500)
    expect(onChangeMock).toHaveBeenCalledTimes(1)
    expect(onChangeMock).toHaveBeenCalledWith({
      formApi: form,
      fieldApi: field,
    })
  })

  it('should run the form listener onBlur', async () => {
    let fieldApiCheck!: AnyFieldApi
    let formApiCheck!: AnyFormApi

    const form = new FormApi({
      defaultValues: {
        name: 'test',
        age: 0,
      },
      listeners: {
        onBlur: ({ fieldApi, formApi }) => {
          fieldApiCheck = fieldApi

          formApiCheck = formApi as any
        },
      },
    })
    form.mount()

    const field = new FieldApi({
      form,
      name: 'name',
    })
    field.mount()
    field.handleBlur()

    expect(fieldApiCheck.state.value).toStrictEqual('test')
    expect(formApiCheck.state.values.name).toStrictEqual('test')
  })

  it('should debounce onBlur listener', async () => {
    vi.useFakeTimers()
    const onBlurMock = vi.fn()

    const form = new FormApi({
      defaultValues: {
        name: '',
      },
      listeners: {
        onBlur: onBlurMock,
        onBlurDebounceMs: 500,
      },
    })
    form.mount()

    const field = new FieldApi({
      form,
      name: 'name',
    })
    field.mount()

    field.handleBlur()
    field.handleBlur()
    expect(onBlurMock).not.toHaveBeenCalled()

    await vi.advanceTimersByTimeAsync(500)
    expect(onBlurMock).toHaveBeenCalledTimes(1)
  })

  it('should run both onBlur and onChange listeners when onBlurDebounceMs and onChangeDebounceMs are provided', async () => {
    vi.useFakeTimers()
    const onBlurMock = vi.fn()
    const onChangeMock = vi.fn()

    const form = new FormApi({
      defaultValues: {
        name: 'test',
        age: 0,
      },
      listeners: {
        onBlur: onBlurMock,
        onBlurDebounceMs: 500,
        onChange: onChangeMock,
        onChangeDebounceMs: 500,
      },
    })
    form.mount()

    const field = new FieldApi({
      form,
      name: 'name',
    })
    field.mount()
    field.handleBlur()
    field.handleChange('test')

    await vi.advanceTimersByTimeAsync(500)
    expect(onBlurMock).toHaveBeenCalledTimes(1)
    expect(onChangeMock).toHaveBeenCalledTimes(1)

    field.handleChange('test2')
    field.handleBlur()

    await vi.advanceTimersByTimeAsync(500)
    expect(onBlurMock).toHaveBeenCalledTimes(2)
    expect(onChangeMock).toHaveBeenCalledTimes(2)
  })

  it('should run the field listener onSubmit', async () => {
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
        onSubmit: ({ value }) => {
          triggered = value
        },
      },
    })

    field.mount()
    await form.handleSubmit()

    expect(triggered).toStrictEqual('test')
  })

  it('should update a nullable object', async () => {
    const form = new FormApi({
      defaultValues: {
        person: null,
      } as { person: { firstName: string } | null },
    })
    form.mount()
    const field = new FieldApi({
      form,
      name: 'person.firstName',
    })

    field.mount()

    field.setValue('firstName', {
      dontUpdateMeta: true,
    })
    expect(form.state.values.person?.firstName).toStrictEqual('firstName')
  })

  it('should update a deep nullable object', async () => {
    const form = new FormApi({
      defaultValues: {
        person: null,
      } as { person: { nameInfo: { first: string } | null } | null },
    })
    form.mount()
    const field = new FieldApi({
      form,
      name: 'person.nameInfo.first',
    })

    field.mount()

    field.setValue('firstName', {
      dontUpdateMeta: true,
    })
    expect(form.state.values.person?.nameInfo?.first).toStrictEqual('firstName')
  })

  it('should update a nullable array', async () => {
    const form = new FormApi({
      defaultValues: {
        persons: null,
      } as { persons: Array<{ nameInfo: { first: string } }> | null },
    })
    form.mount()
    const field = new FieldApi({
      form,
      name: 'persons',
    })

    field.mount()

    field.pushValue({ nameInfo: { first: 'firstName' } })
    expect(form.state.values.persons).toStrictEqual([
      { nameInfo: { first: 'firstName' } },
    ])
  })

  it('should add a new value to the formApi errorMap', () => {
    interface Form {
      name: string
    }
    const form = new FormApi({ defaultValues: {} as Form })
    form.mount()
    form.setErrorMap({
      onChange: "name can't be Josh",
    } as never)
    expect(form.state.errorMap.onChange).toEqual("name can't be Josh")
  })

  it('should preserve other values in the formApi errorMap when adding other values', () => {
    interface Form {
      name: string
    }
    const form = new FormApi({ defaultValues: {} as Form })
    form.mount()
    form.setErrorMap({
      onChange: "name can't be Josh",
    } as never)
    expect(form.state.errorMap.onChange).toEqual("name can't be Josh")
    form.setErrorMap({
      onBlur: 'name must begin with uppercase',
    } as never)
    expect(form.state.errorMap.onChange).toEqual("name can't be Josh")
    expect(form.state.errorMap.onBlur).toEqual('name must begin with uppercase')
  })

  it('should replace errorMap value if it exists in the FormApi object', () => {
    interface Form {
      name: string
    }
    const form = new FormApi({ defaultValues: {} as Form })
    form.mount()
    form.setErrorMap({
      onChange: "name can't be Josh",
    } as never)
    expect(form.state.errorMap.onChange).toEqual("name can't be Josh")
    form.setErrorMap({
      onChange: 'other validation error',
    } as never)
    expect(form.state.errorMap.onChange).toEqual('other validation error')
  })

  it('should spread errors in fields when setErrorMap receives a global form validation error', () => {
    const form = new FormApi({
      defaultValues: { name: '', interests: [] as { label: string }[] },
    })
    form.mount()

    const field = new FieldApi({ form, name: 'name' })
    field.mount()

    const arrayElementField = new FieldApi({ form, name: 'interests[0].label' })
    arrayElementField.mount()

    form.setErrorMap({
      onChange: {
        form: 'global error',
        fields: {
          name: 'name is required',
          'interests[0].label': 'label is required',
        },
      },
      onBlur: 'Form Error' as never,
    })

    expect(form.state.errorMap.onChange).toEqual('global error')
    expect(form.state.errorMap.onBlur).toEqual('Form Error')
    expect(field.getMeta().errorMap.onChange).toEqual('name is required')
    expect(arrayElementField.getMeta().errorMap.onChange).toEqual(
      'label is required',
    )
  })

  it("should set errors for the fields from the form's onSubmit validator", async () => {
    const form = new FormApi({
      defaultValues: {
        firstName: '',
      },
      validators: {
        onSubmit: ({ value }) => {
          if (value.firstName.length === 0) {
            return {
              form: 'something went wrong',
              fields: {
                firstName: 'first name is required',
              },
            }
          }

          return null
        },
      },
    })

    form.mount()

    const firstNameField = new FieldApi({
      form,
      name: 'firstName',
      validators: {
        onSubmit: ({ value }) => {
          if (value === 'nothing') return 'value cannot be "nothing"'
          return null
        },
      },
    })

    firstNameField.mount()

    // Check if the error is returned from the form's onSubmit validator
    await form.handleSubmit()
    expect(form.state.isFieldsValid).toEqual(false)
    expect(form.state.canSubmit).toEqual(false)
    expect(firstNameField.state.meta.errorMap.onSubmit).toBe(
      'first name is required',
    )
    expect(form.state.errorMap.onSubmit).toBe('something went wrong')

    // Check if the error is gone after the value is changed
    firstNameField.setValue('nothing')
    // Handling the blur is needed, because the `blur` error on the field
    // is not cleared up before `handleSubmit` is called, so the field
    // is considered to be invalid.
    firstNameField.handleBlur()
    await form.handleSubmit()

    expect(firstNameField.state.meta.errorMap.onSubmit).toBe(
      'value cannot be "nothing"',
    )

    // Check if the error from the field's validator is shown
    firstNameField.setValue('something else')
    await form.handleSubmit()
    expect(firstNameField.state.meta.errorMap.onSubmit).toBe(undefined)
    expect(form.state.errors).toStrictEqual([])
  })

  it('should run validators in order form sync -> field sync -> form async -> field async', async () => {
    const order: string[] = []
    const formAsyncChange = vi.fn().mockImplementation(async () => {
      order.push('formAsyncChange')
      await sleep(1000)
    })
    const formSyncChange = vi.fn().mockImplementation(() => {
      order.push('formSyncChange')
    })
    const fieldAsyncChange = vi.fn().mockImplementation(async () => {
      order.push('fieldAsyncChange')
      await sleep(1000)
    })
    const fieldSyncChange = vi.fn().mockImplementation(() => {
      order.push('fieldSyncChange')
    })

    const form = new FormApi({
      defaultValues: {
        firstName: '',
      },
      validators: {
        onChange: formSyncChange,
        onChangeAsync: formAsyncChange,
      },
    })

    const firstNameField = new FieldApi({
      form,
      name: 'firstName',
      validators: {
        onChange: fieldSyncChange,
        onChangeAsync: fieldAsyncChange,
      },
    })

    form.mount()
    firstNameField.mount()

    firstNameField.handleChange('something')
    await vi.runAllTimersAsync()

    expect(order).toStrictEqual([
      'formSyncChange',
      'fieldSyncChange',
      'formAsyncChange',
      'fieldAsyncChange',
    ])
  })

  it('should not run form async validator if field sync has errored', async () => {
    const formAsyncChange = vi.fn()
    const formSyncChange = vi.fn()

    const form = new FormApi({
      defaultValues: {
        firstName: '',
      },
      validators: {
        onChange: formSyncChange,
        onChangeAsync: formAsyncChange,
      },
    })

    const firstNameField = new FieldApi({
      form,
      name: 'firstName',
      validators: {
        onChange: ({ value }) => (value.length > 0 ? undefined : 'field error'),
      },
    })

    form.mount()
    firstNameField.mount()

    firstNameField.handleChange('')
    await vi.runAllTimersAsync()

    expect(formSyncChange).toHaveBeenCalled()
    expect(firstNameField.state.meta.errorMap.onChange).toBe('field error')
    expect(formAsyncChange).not.toHaveBeenCalled()
  })

  it('runs form async validator if field sync has errored and asyncAlways is true', async () => {
    const formAsyncChange = vi.fn()
    const formSyncChange = vi.fn()

    const form = new FormApi({
      defaultValues: {
        firstName: '',
      },
      validators: {
        onChange: formSyncChange,
        onChangeAsync: formAsyncChange,
      },
    })

    const firstNameField = new FieldApi({
      form,
      name: 'firstName',
      asyncAlways: true,
      validators: {
        onChange: ({ value }) => (value.length > 0 ? undefined : 'field error'),
      },
    })

    form.mount()
    firstNameField.mount()

    firstNameField.handleChange('')
    await vi.runAllTimersAsync()

    expect(formSyncChange).toHaveBeenCalled()
    expect(firstNameField.state.meta.errorMap.onChange).toBe('field error')
    expect(formAsyncChange).toHaveBeenCalled()
  })

  it("should set errors for the fields from the form's onChange validator", async () => {
    const form = new FormApi({
      defaultValues: {
        firstName: 'something',
      },
      validators: {
        onChange: ({ value }) => {
          if (value.firstName.length === 0) {
            return {
              fields: {
                firstName: 'first name is required',
              },
            }
          }

          return null
        },
      },
    })
    form.mount()
    const firstNameField = new FieldApi({
      form,
      name: 'firstName',
      validators: {
        onChange: ({ value }) => {
          if (value === 'nothing') return 'value cannot be "nothing"'

          return null
        },
      },
    })

    firstNameField.mount()

    // Check if we get an error from the form's `onChange` validator
    firstNameField.setValue('')

    expect(form.state.isFieldsValid).toEqual(false)
    expect(form.state.canSubmit).toEqual(false)
    expect(firstNameField.state.meta.errorMap.onChange).toBe(
      'first name is required',
    )

    // Check if we can make the error go away by changing the value
    firstNameField.setValue('one')
    expect(firstNameField.state.meta.errorMap.onChange).toBe(undefined)

    // Check if we get an error from the field's `onChange` validator
    firstNameField.setValue('nothing')

    expect(form.state.isFieldsValid).toEqual(false)
    expect(form.state.canSubmit).toEqual(false)
    expect(firstNameField.state.meta.errorMap.onChange).toBe(
      'value cannot be "nothing"',
    )

    // Check if we can make the error go away by changing the value
    firstNameField.setValue('one')
    expect(firstNameField.state.meta.errorMap.onChange).toBe(undefined)
  })

  it("should remove the onSubmit errors set from the form's validators after the field has been touched", async () => {
    const form = new FormApi({
      defaultValues: {
        firstName: '',
      },
      validators: {
        onSubmit: ({ value }) => {
          if (value.firstName.length === 0) {
            return {
              form: 'something went wrong',
              fields: {
                firstName: 'first name is required',
              },
            }
          }

          return null
        },
      },
    })
    form.mount()
    const firstNameField = new FieldApi({
      form,
      name: 'firstName',
    })

    firstNameField.mount()

    await form.handleSubmit()

    expect(firstNameField.state.meta.errorMap.onSubmit).toEqual(
      'first name is required',
    )

    firstNameField.setValue('this is a first name')

    expect(firstNameField.state.meta.errorMap.onSubmit).toBe(undefined)
  })

  it("should set errors for the fields from the form's onSubmit validator for array fields", async () => {
    const form = new FormApi({
      defaultValues: {
        names: ['person'],
      },
      validators: {
        onSubmit: ({ value }) => {
          return value.names.includes('person-2')
            ? {
                fields: {
                  names: 'person-2 cannot be used',
                },
              }
            : undefined
        },
      },
    })

    form.mount()

    const namesField = new FieldApi({ form, name: 'names' })
    namesField.mount()

    namesField.setValue((value) => [...value, 'person-2'])

    await form.handleSubmit()

    expect(namesField.state.meta.errorMap.onSubmit).toBe(
      'person-2 cannot be used',
    )
  })

  it("should set errors for the fields from the form's onSubmitAsync validator for array fields", async () => {
    vi.useFakeTimers()

    const form = new FormApi({
      defaultValues: {
        names: ['test'],
      },
      asyncDebounceMs: 1,
      validators: {
        onSubmitAsync: async ({ value }) => {
          await sleep(1)
          if (value.names.includes('other')) {
            return { fields: { names: 'Please enter a different value' } }
          }
          return
        },
      },
    })
    form.mount()
    const field = new FieldApi({
      form,
      name: 'names',
    })

    field.mount()
    field.pushValue('other')

    expect(field.state.meta.errors.length).toBe(0)

    form.handleSubmit()
    await vi.runAllTimersAsync()

    expect(field.state.meta.errorMap.onSubmit).toBe(
      'Please enter a different value',
    )

    field.removeValue(1)
    form.handleSubmit()
    await vi.runAllTimersAsync()

    expect(field.state.value).toStrictEqual(['test'])
    expect(field.state.meta.errors.length).toBe(0)
    expect(field.state.meta.errorMap.onSubmit).toBe(undefined)
  })

  it("should be able to set errors on nested field inside of an array from the form's validators", async () => {
    interface Employee {
      firstName: string
    }
    interface Form {
      employees: Partial<Employee>[]
    }

    const form = new FormApi({
      validators: {
        onSubmit: ({ value }) => {
          const fieldWithErrorIndex = value.employees.findIndex(
            (val) => val.firstName === 'person-2',
          )

          if (fieldWithErrorIndex !== -1) {
            return {
              fields: {
                [`employees[${fieldWithErrorIndex}].firstName`]:
                  'person-2 is banned from registering',
              },
            }
          }
          return null
        },
      },
      defaultValues: {} as Form,
    })
    form.mount()
    const field = new FieldApi({
      form,
      name: 'employees',
      defaultValue: [],
    })

    field.mount()

    const fieldInArray = new FieldApi({
      form,
      name: `employees[0].firstName`,
      defaultValue: 'person-2',
    })

    fieldInArray.mount()
    await form.handleSubmit()

    expect(form.state.isFieldsValid).toEqual(false)
    expect(form.state.canSubmit).toEqual(false)
    expect(fieldInArray.state.meta.errorMap.onSubmit).toBe(
      'person-2 is banned from registering',
    )

    fieldInArray.setValue('Somebody else')

    await form.handleSubmit()
    expect(form.state.isFieldsValid).toEqual(true)
    expect(form.state.canSubmit).toEqual(true)
    expect(fieldInArray.state.meta.errors.length).toBe(0)

    await form.handleSubmit()
  })

  it("should set errors on a linked field from the form's onChange validator", async () => {
    const form = new FormApi({
      defaultValues: {
        password: '',
        confirm_password: '',
      },
      validators: {
        onChange: ({ value }) => {
          if (value.confirm_password !== value.password) {
            return {
              fields: {
                confirm_password: 'passwords do not match',
              },
            }
          }
          return null
        },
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
      },
    })

    passField.mount()
    passconfirmField.mount()

    passField.setValue('one')

    expect(form.state.isFieldsValid).toEqual(false)
    expect(form.state.canSubmit).toEqual(false)
    expect(passconfirmField.state.meta.errorMap.onChange).toBe(
      'passwords do not match',
    )

    passconfirmField.setValue('one')
    expect(form.state.isFieldsValid).toEqual(true)
    expect(form.state.canSubmit).toEqual(true)
    expect(passconfirmField.state.meta.errors.length).toBe(0)
  })

  it("should set errors on a linked field from the form's onChangeAsync validator", async () => {
    vi.useFakeTimers()

    const form = new FormApi({
      defaultValues: {
        password: '',
        confirm_password: '',
      },
      validators: {
        onChangeAsync: async ({ value }) => {
          if (value.confirm_password !== value.password) {
            return {
              fields: {
                confirm_password: 'passwords do not match',
              },
            }
          }
          return null
        },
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
      },
    })

    passField.mount()
    passconfirmField.mount()

    passField.setValue('one')

    await vi.runAllTimersAsync()

    expect(form.state.isFieldsValid).toEqual(false)
    expect(form.state.canSubmit).toEqual(false)
    expect(passconfirmField.state.meta.errorMap.onChange).toBe(
      'passwords do not match',
    )

    passconfirmField.setValue('one')

    await vi.runAllTimersAsync()

    expect(form.state.isFieldsValid).toBe(true)
    expect(form.state.canSubmit).toBe(true)
    expect(passconfirmField.state.meta.errors.length).toBe(0)
  })

  it('should not leave linked fields stuck in isValidating when multiple setValue calls trigger concurrent async validation', async () => {
    vi.useFakeTimers()
    const validationFn = vi.fn()

    const form = new FormApi({
      defaultValues: {
        street: '',
        houseNo: '',
        zipCode: '',
        city: '',
      },
    })

    form.mount()

    const street = new FieldApi({
      form,
      name: 'street',
      validators: {
        onChangeListenTo: ['houseNo', 'zipCode', 'city'],
        onChangeAsyncDebounceMs: 300,
        onChangeAsync: async () => {
          await sleep(500)
          await validationFn()
          return undefined
        },
      },
    })
    const houseNo = new FieldApi({ form, name: 'houseNo' })
    const zipCode = new FieldApi({ form, name: 'zipCode' })
    const city = new FieldApi({ form, name: 'city' })

    street.mount()
    houseNo.mount()
    zipCode.mount()
    city.mount()

    // Simulate browser autofill: all fields set in rapid succession
    street.setValue('Foo Street')
    houseNo.setValue('2')
    zipCode.setValue('12345')
    city.setValue('Barrington')

    // Run debounce + async validation
    try {
      await vi.runAllTimersAsync()

      expect.soft(validationFn).toHaveBeenCalledTimes(1)

      expect.soft(street.getMeta().isValidating).toBe(false)
      expect.soft(houseNo.getMeta().isValidating).toBe(false)
      expect.soft(zipCode.getMeta().isValidating).toBe(false)
      expect.soft(city.getMeta().isValidating).toBe(false)

      expect.soft(form.state.isFieldsValidating).toBe(false)
      expect.soft(form.state.isFieldsValid).toBe(true)
      expect.soft(form.state.isValid).toBe(true)
      expect.soft(form.state.canSubmit).toBe(true)
    } finally {
      vi.useRealTimers()
    }
  })

  it("should set field errors from the form's onMount validator", async () => {
    const form = new FormApi({
      defaultValues: {
        firstName: '',
      },
      validators: {
        onMount: () => {
          return {
            form: 'something went wrong',
            fields: {
              firstName: 'first name is required',
            },
          }
        },
      },
    })

    const firstNameField = new FieldApi({
      form,
      name: 'firstName',
    })

    firstNameField.mount()
    form.mount()

    expect(form.state.errorMap.onMount).toBe('something went wrong')
    expect(firstNameField.state.meta.errorMap.onMount).toBe(
      'first name is required',
    )
  })

  it("preserves field errors from the form's onMount validator before fields mount", () => {
    const form = new FormApi({
      defaultValues: {
        firstName: '',
      },
      validators: {
        onMount: () => ({
          fields: {
            firstName: 'first name is required',
          },
        }),
      },
    })

    form.mount()

    const firstNameField = new FieldApi({
      form,
      name: 'firstName',
    })

    firstNameField.mount()

    expect(firstNameField.state.meta.errorMap.onMount).toBe(
      'first name is required',
    )
    expect(firstNameField.state.meta.errorSourceMap.onMount).toBe('form')
    expect(firstNameField.state.meta.errors).toEqual(['first name is required'])
  })

  it('clears errors on all fields affected by form validation when condition resolves', () => {
    const form = new FormApi({
      defaultValues: {
        firstName: '',
        lastName: '',
      },
      validators: {
        onChange: ({ value }) => {
          if (value.firstName && value.lastName) {
            return {
              fields: {
                firstName: 'Do not enter both firstName and lastName',
                lastName: 'Do not enter both firstName and lastName',
              },
            }
          }
          return null
        },
      },
    })
    form.mount()

    const firstNameField = new FieldApi({
      form,
      name: 'firstName',
    })
    firstNameField.mount()

    const lastNameField = new FieldApi({
      form,
      name: 'lastName',
    })
    lastNameField.mount()

    // Set values to trigger validation errors
    firstNameField.setValue('John')
    lastNameField.setValue('Doe')

    // Verify both fields have errors
    expect(firstNameField.state.meta.errors).toContain(
      'Do not enter both firstName and lastName',
    )
    expect(lastNameField.state.meta.errors).toContain(
      'Do not enter both firstName and lastName',
    )

    // Clear one field's value
    firstNameField.setValue('')

    // Verify both fields have their errors cleared
    expect(firstNameField.state.meta.errors).toStrictEqual([])
    expect(lastNameField.state.meta.errors).toStrictEqual([])
  })

  it('clears previous form level errors for subfields when they are no longer valid', () => {
    const form = new FormApi({
      defaultValues: {
        interests: [
          { interestName: 'Interest 1' },
          { interestName: 'Interest 2' },
        ],
      },
      validators: {
        onChange: ({ value }) => {
          const interestNames = value.interests.map(
            (interest) => interest.interestName,
          )
          const uniqueInterestNames = new Set(interestNames)

          if (uniqueInterestNames.size !== interestNames.length) {
            return {
              fields: {
                interests: 'No duplicate interests allowed',
              },
            }
          }

          return null
        },
      },
    })
    form.mount()

    const interestsField = new FieldApi({
      form,
      name: 'interests',
    })
    interestsField.mount()

    const field0 = new FieldApi({
      form,
      name: 'interests[0].interestName',
    })
    field0.mount()

    const field1 = new FieldApi({
      form,
      name: 'interests[1].interestName',
    })
    field1.mount()

    // When creating a duplicate interest via form level validator
    field1.setValue('Interest 1')
    expect(interestsField.state.meta.errors).toStrictEqual([
      'No duplicate interests allowed',
    ])

    // When fixing the duplicate interest via form level validator
    field1.setValue('Interest 2')
    expect(interestsField.state.meta.errors).toStrictEqual([])
  })

  it('should not change the onBlur state of the fields when the form is submitted', async () => {
    const form = new FormApi({
      defaultValues: {
        firstName: '',
        lastName: '',
      },
    })

    const firstNameField = new FieldApi({
      form,
      name: 'firstName',
    })
    firstNameField.mount()

    const lastNameField = new FieldApi({
      form,
      name: 'lastName',
    })
    lastNameField.mount()

    firstNameField.handleBlur()

    expect(firstNameField.state.meta.isBlurred).toBe(true)

    await form.handleSubmit()

    expect(firstNameField.state.meta.isBlurred).toBe(true)
    expect(lastNameField.state.meta.isBlurred).toBe(false)
  })

  it('should pass the handleSubmit meta data to onSubmit', async () => {
    const form = new FormApi({
      onSubmitMeta: {} as { dinosaur: string },
      onSubmit: async ({ meta }) => {
        expect(meta.dinosaur).toEqual('Stegosaurus')
      },
    })

    await form.handleSubmit({ dinosaur: 'Stegosaurus' })
  })

  it('should pass the handleSubmit meta data to onSubmitInvalid', async () => {
    const form = new FormApi({
      onSubmitMeta: {} as { dinosaur: string },
      onSubmitInvalid: async ({ meta }) => {
        expect(meta.dinosaur).toEqual('Stegosaurus')
      },
    })

    await form.handleSubmit({ dinosaur: 'Stegosaurus' })
  })

  it('should pass the handleSubmit meta data to the onSubmit listener', async () => {
    const form = new FormApi({
      onSubmitMeta: {} as { dinosaur: string },
      listeners: {
        onSubmit: ({ meta }) => {
          expect(meta.dinosaur).toEqual('Stegosaurus')
        },
      },
    })

    await form.handleSubmit({ dinosaur: 'Stegosaurus' })
  })

  it('should pass the handleSubmit default meta data to onSubmit', async () => {
    const form = new FormApi({
      onSubmitMeta: { dinosaur: 'Frank' } as { dinosaur: string },
      onSubmit: async ({ meta }) => {
        expect(meta.dinosaur).toEqual('Frank')
      },
    })

    await form.handleSubmit()
  })

  it('should call onSubmitInvalid when submitting while canSubmit is false (e.g., onMount error present)', async () => {
    const onInvalid = vi.fn()

    const form = new FormApi({
      defaultValues: { name: '' },
      validators: {
        onMount: ({ value }) => (!value.name ? 'Name required' : undefined),
      },
      onSubmitInvalid: ({ value, formApi }) => {
        onInvalid(value, formApi)
      },
    })

    form.mount()

    // Mount a field to participate in touched/dirty state
    new FieldApi({ form, name: 'name' }).mount()

    // With an onMount error present, the form is invalid and cannot submit
    expect(form.state.canSubmit).toBe(false)

    await form.handleSubmit()

    expect(onInvalid).toHaveBeenCalledTimes(1)
  })

  it('should pass the handleSubmit default meta data to onSubmitInvalid', async () => {
    const form = new FormApi({
      onSubmitMeta: { dinosaur: 'Frank' } as { dinosaur: string },
      onSubmitInvalid: async ({ meta }) => {
        expect(meta.dinosaur).toEqual('Frank')
      },
    })

    await form.handleSubmit()
  })

  it('should pass the handleSubmit default meta data to the onSubmit listener', async () => {
    const form = new FormApi({
      onSubmitMeta: { dinosaur: 'Frank' } as { dinosaur: string },
      listeners: {
        onSubmit: ({ meta }) => {
          expect(meta.dinosaur).toEqual('Frank')
        },
      },
    })

    await form.handleSubmit()
  })

  it('should read and update union objects', async () => {
    const form = new FormApi({
      defaultValues: {
        person: { firstName: 'firstName' },
      } as { person?: { firstName: string } | { age: number } | null },
    })

    const field = new FieldApi({
      form,
      name: 'person.firstName',
    })
    field.mount()
    expect(field.getValue()).toStrictEqual('firstName')

    form.setFieldValue('person', { age: 0 })

    const field2 = new FieldApi({
      form,
      name: 'person.age',
    })
    field2.mount()
    expect(field2.getValue()).toStrictEqual(0)
  })

  it('should update isSubmitSuccessful correctly during form submission', async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined)
    const form = new FormApi({
      defaultValues: {
        name: 'test',
      },
      onSubmit,
    })

    form.mount()

    expect(form.state.isSubmitSuccessful).toBe(false)

    await form.handleSubmit()

    expect(form.state.isSubmitSuccessful).toBe(true)
    expect(onSubmit).toHaveBeenCalledTimes(1)

    // Simulate a failed submission
    onSubmit.mockRejectedValueOnce(new Error('Submission failed'))

    await expect(form.handleSubmit()).rejects.toThrow('Submission failed')

    expect(form.state.isSubmitSuccessful).toBe(false)
  })

  it('should reset the fields value and meta to default state', async () => {
    const form = new FormApi({
      defaultValues: {
        name: 'tony',
      } as { name: string },
    })
    form.mount()
    const field = new FieldApi({
      form,
      name: 'name',
    })

    field.mount()
    field.setValue('hawk')

    expect(form.state.values.name).toStrictEqual('hawk')
    expect(field.state.meta.isTouched).toBe(true)

    form.resetField('name')
    expect(form.state.values.name).toStrictEqual('tony')
    expect(field.state.meta.isTouched).toBe(false)
  })

  it('should set the form isDefaultValue meta', async () => {
    const form = new FormApi({
      defaultValues: {
        name: 'tony',
        lastName: 'hawk',
      },
    })
    form.mount()

    const nameField = new FieldApi({
      form,
      name: 'name',
    })
    nameField.mount()

    const lastNameField = new FieldApi({
      form,
      name: 'lastName',
    })
    lastNameField.mount()

    lastNameField.setValue('')
    expect(form.state.isDefaultValue).toBe(false)

    lastNameField.setValue('hawk')
    expect(form.state.isDefaultValue).toBe(true)
  })

  it('should allow submission, when the form is invalid, with canSubmitWhenInvalid', async () => {
    const form = new FormApi({
      defaultValues: {
        firstName: '',
      },
      canSubmitWhenInvalid: true,
      validators: {
        onMount: () => {
          return {
            form: 'something went wrong',
            fields: {
              firstName: 'first name is required',
            },
          }
        },
      },
    })
    form.mount()
    expect(form.state.isValid).toBe(false)
    expect(form.state.canSubmit).toBe(true)
  })

  it('should pass the current values to the Standard Schema when calling parseValuesWithSchema', async () => {
    const schema = z.object({
      firstName: z.string().min(3),
    })

    const form = new FormApi({
      defaultValues: {
        firstName: '',
      },
    })
    form.mount()

    // First name schema should complain that 'firstName' is too short
    const issueResult = form.parseValuesWithSchema(schema)
    expect(issueResult).toBeDefined()
    expect(Array.isArray(issueResult)).toBe(false)

    expect(issueResult).toHaveProperty('fields')
    expect(issueResult).toHaveProperty('form')

    expect(issueResult?.fields).toHaveProperty('firstName')
    expect(Array.isArray(issueResult?.fields['firstName'])).toBe(true)
    expect(issueResult?.fields['firstName']?.length).toBeGreaterThan(0)

    form.setFieldValue(
      'firstName',
      'some long name that satisfies firstNameSchemaResult',
    )
    // firstName should now be satisfied
    const successResult = form.parseValuesWithSchema(schema)
    expect(successResult).toBeUndefined()
  })

  it('should pass the current values to the Standard Schema when calling parseValuesWithSchemaAsync', async () => {
    vi.useFakeTimers()

    const schema = z.object({
      firstName: z.string().min(3),
    })

    const form = new FormApi({
      defaultValues: {
        firstName: '',
      },
    })
    form.mount()

    // First name schema should complain that 'firstName' is too short
    const issuePromise = form.parseValuesWithSchemaAsync(schema)
    expect(issuePromise).toBeInstanceOf(Promise)

    const issueResult = await issuePromise

    expect(issueResult).toBeDefined()
    expect(Array.isArray(issueResult)).toBe(false)

    expect(issueResult).toHaveProperty('fields')
    expect(issueResult).toHaveProperty('form')

    expect(issueResult?.fields).toHaveProperty('firstName')
    expect(Array.isArray(issueResult?.fields['firstName'])).toBe(true)
    expect(issueResult?.fields['firstName']?.length).toBeGreaterThan(0)

    form.setFieldValue(
      'firstName',
      'some long name that satisfies firstNameSchemaResult',
    )

    // firstName should now be satisfied
    const successPromise = form.parseValuesWithSchemaAsync(schema)
    expect(successPromise).toBeInstanceOf(Promise)

    const successResult = await successPromise
    expect(successResult).toBeUndefined()
  })

  it('should throw an error when passing an async Standard Schema to parseValuesWithSchema', async () => {
    const testSchema = z
      .object({
        name: z.string(),
      })
      .superRefine(async () => {
        await sleep(1000)
        return true
      })

    const form = new FormApi({
      defaultValues: {
        name: '',
      },
    })
    form.mount()

    // async passed to sync should error
    expect(() => {
      form.parseValuesWithSchema(testSchema)
    }).toThrowError()
    // async to async is fine
    expect(() => {
      form.parseValuesWithSchemaAsync(testSchema)
    }).not.toThrowError()
    // sync to async is also fine
    expect(() => {
      form.parseValuesWithSchemaAsync(z.any())
    }).not.toThrowError()
  })

  it('should delete fields when resetting an array field to an empty array', () => {
    const employees = [
      {
        firstName: 'Darcy',
      },
    ]

    const form = new FormApi({
      defaultValues: {
        employees,
      },
    })
    form.mount()

    form.clearFieldValues('employees')

    expect(form.getFieldValue('employees')).toEqual([])
    expect(form.getFieldValue(`employees[0]`)).toBeUndefined()
    expect(form.getFieldMeta(`employees[0]`)).toBeUndefined()
    expect(form.state.values.employees).toStrictEqual([])
  })
})

it('should reset the errorSourceMap for the field when the form is reset', () => {
  const form = new FormApi({
    defaultValues: {
      name: 'tony',
    } as { name: string },
    validators: {
      onChange: () => {
        return {
          fields: { name: 'Error' },
        }
      },
    },
  })
  form.mount()

  const field = new FieldApi({
    form,
    name: 'name',
  })
  field.mount()
  field.setValue('hawk')

  expect(form.getFieldMeta('name')?.errorSourceMap.onChange).toEqual('form')
  form.reset()
  expect(form.getFieldMeta('name')?.errorSourceMap).toEqual({})
})

it('should reset the errorSourceMap for the field when the field is reset', () => {
  const form = new FormApi({
    defaultValues: {
      name: 'tony',
    } as { name: string },
  })
  form.mount()

  const field = new FieldApi({
    form,
    name: 'name',
    validators: {
      onChange: () => 'Error',
    },
  })
  field.mount()
  field.setValue('hawk')

  expect(form.getFieldMeta('name')?.errorSourceMap.onChange).toEqual('field')
  form.resetField('name')
  expect(form.getFieldMeta('name')?.errorSourceMap).toEqual({})
})

it('should set the errorSourceMap undefined when form level validator is resolved', () => {
  const form = new FormApi({
    defaultValues: {
      name: 'tony',
    } as { name: string },
    validators: {
      onChange: ({ value }) => {
        return {
          fields: {
            name: value.name !== 'tony' ? 'Error' : null,
          },
        }
      },
    },
  })
  form.mount()

  const field = new FieldApi({
    form,
    name: 'name',
  })
  field.mount()

  field.setValue('not tony')

  expect(form.getFieldMeta('name')?.errorSourceMap.onChange).toEqual('form')

  field.setValue('tony')

  expect(form.getFieldMeta('name')?.errorSourceMap.onChange).toBeUndefined()
})

it('should set the errorSourceMap undefined when field level validator is resolved', () => {
  const form = new FormApi({
    defaultValues: {
      name: 'tony',
    } as { name: string },
  })

  const field = new FieldApi({
    form,
    name: 'name',
    validators: {
      onChange: ({ value }) => (value !== 'tony' ? 'Error' : undefined),
    },
  })
  field.mount()

  field.setValue('not tony')

  expect(form.getFieldMeta('name')?.errorSourceMap.onChange).toEqual('field')

  field.setValue('tony')

  expect(form.getFieldMeta('name')?.errorSourceMap.onChange).toBeUndefined()
})

it('should set errorSourceMap to form when field error is resolved but form error is not', () => {
  const form = new FormApi({
    defaultValues: {
      name: 'tony',
    } as { name: string },
    validators: {
      onChange: ({ value }) => {
        return {
          fields: {
            name: value.name === 'Tony' ? 'Name cannot be Tony' : null,
          },
        }
      },
    },
  })

  const field = new FieldApi({
    form,
    name: 'name',
    validators: {
      onChange: ({ value }) =>
        value === 'John' ? 'Name cannot be John' : null,
    },
  })
  field.mount()

  field.setValue('John')

  expect(form.getFieldMeta('name')?.errorSourceMap.onChange).toEqual('field')

  field.setValue('Tony')

  expect(form.getFieldMeta('name')?.errorSourceMap.onChange).toEqual('form')
})

it('should prioritze field error over form error on errorSourceMap', () => {
  const form = new FormApi({
    defaultValues: {
      name: 'tony',
    } as { name: string },
    validators: {
      onChange: ({ value }) => {
        return {
          fields: {
            name: value.name === 'John' ? 'Error from form' : null,
          },
        }
      },
    },
  })

  const field = new FieldApi({
    form,
    name: 'name',
    validators: {
      onChange: ({ value }) => (value === 'John' ? 'Error from field' : null),
    },
  })

  field.mount()

  expect(field.getMeta().errorMap.onChange).toBeUndefined()
  expect(form.getFieldMeta('name')?.errorSourceMap.onChange).toBeUndefined()

  field.setValue('John')

  expect(field.getMeta().errorMap.onChange).toEqual('Error from field')
  expect(form.getFieldMeta('name')?.errorSourceMap.onChange).toEqual('field')

  field.setValue('Tony')

  expect(field.getMeta().errorMap.onChange).toBeUndefined()
  expect(form.getFieldMeta('name')?.errorSourceMap.onChange).toBeUndefined()
})

it('should run form level async validation onChange and update the errorSourceMap', async () => {
  vi.useFakeTimers()

  const form = new FormApi({
    defaultValues: {
      name: 'test',
    },
    validators: {
      onChangeAsync: async ({ value }) => {
        await sleep(1000)
        if (value.name === 'other')
          return {
            fields: {
              name: 'Please enter a different value',
            },
          }
        return null
      },
    },
  })
  const field = new FieldApi({
    form,
    name: 'name',
  })
  form.mount()

  field.mount()

  expect(form.state.errors.length).toBe(0)
  field.setValue('other')
  await vi.runAllTimersAsync()

  expect(field.getMeta().errorMap).toMatchObject({
    onChange: 'Please enter a different value',
  })

  expect(field.getMeta().errorSourceMap.onChange).toEqual('form')
})

it('should run field level async validation onChange and update the errorSourceMap', async () => {
  vi.useFakeTimers()

  const form = new FormApi({
    defaultValues: {
      name: 'test',
    },
  })
  const field = new FieldApi({
    form,
    name: 'name',
    validators: {
      onChangeAsync: async ({ value }) => {
        await sleep(1000)
        if (value === 'other') return 'Please enter a different value'
        return null
      },
    },
  })
  form.mount()
  field.mount()

  field.setValue('other')
  await vi.runAllTimersAsync()

  expect(field.getMeta().errorMap).toMatchObject({
    onChange: 'Please enter a different value',
  })

  expect(field.getMeta().errorSourceMap.onChange).toEqual('field')
})

it('should shift sourceMap to form when async field error is resolved but async form error is not', async () => {
  vi.useFakeTimers()

  const form = new FormApi({
    defaultValues: {
      name: 'tony',
    } as { name: string },
    validators: {
      onChange: ({ value }) => {
        return {
          fields: { name: value.name === 'John' ? 'Error from form' : null },
        }
      },
    },
  })

  const field = new FieldApi({
    form,
    name: 'name',
    validators: {
      onChangeAsync: async ({ value }) => {
        await sleep(1000)
        if (value === 'other') return 'Please enter a different value'
        return null
      },
    },
  })

  form.mount()
  field.mount()

  field.setValue('other')
  await vi.runAllTimersAsync()

  expect(field.getMeta().errorSourceMap.onChange).toEqual('field')

  field.setValue('John')
  await vi.runAllTimersAsync()

  expect(field.getMeta().errorSourceMap.onChange).toEqual('form')
})

it('should shift sourceMap to field when async form error is resolved but async field error is not', async () => {
  vi.useFakeTimers()

  const form = new FormApi({
    defaultValues: {
      name: 'tony',
    } as { name: string },
    validators: {
      onChange: ({ value }) => {
        return {
          fields: { name: value.name === 'John' ? 'Error from form' : null },
        }
      },
    },
  })

  const field = new FieldApi({
    form,
    name: 'name',
    validators: {
      onChangeAsync: async ({ value }) => {
        await sleep(1000)
        if (value === 'other') return 'Please enter a different value'
        return null
      },
    },
  })

  form.mount()
  field.mount()

  field.setValue('other')
  await vi.runAllTimersAsync()

  expect(field.getMeta().errorSourceMap.onChange).toEqual('field')

  field.setValue('John')
  await vi.runAllTimersAsync()

  expect(field.getMeta().errorSourceMap.onChange).toEqual('form')
})

it('should mark sourceMap as undefined when async field error is resolved', async () => {
  vi.useFakeTimers()
  const form = new FormApi({
    defaultValues: {
      name: 'tony',
    } as { name: string },
  })

  const field = new FieldApi({
    form,
    name: 'name',
    validators: {
      onChangeAsync: async ({ value }) => {
        await sleep(1000)
        if (value === 'other') return 'Please enter a different value'
        return null
      },
    },
  })

  form.mount()
  field.mount()

  field.setValue('other')
  await vi.runAllTimersAsync()

  expect(field.getMeta().errorSourceMap.onChange).toEqual('field')

  field.setValue('John')
  await vi.runAllTimersAsync()

  expect(field.getMeta().errorSourceMap.onChange).toBeUndefined()
})

it('should reset nested object fields', () => {
  const defaultValues = {
    shallow: '',
    nested: {
      field: {
        name: '',
      },
    },
  }

  const form = new FormApi({
    defaultValues,
  })
  form.mount()

  form.setFieldValue('shallow', 'Shallow')
  form.setFieldValue('nested.field.name', 'Nested')

  expect(form.state.values.shallow).toEqual('Shallow')
  expect(form.state.values.nested.field.name).toEqual('Nested')

  form.resetField('shallow')
  expect(form.state.values.shallow).toEqual('')

  form.resetField('nested.field.name')
  expect(form.state.values.nested.field.name).toEqual('')
})

it('should reset nested array fields', () => {
  const defaultValues = {
    shallow: '',
    nested: {
      arr: [{ name: '' }, { test: 'array-test' }],
    },
  }

  const form = new FormApi({
    defaultValues,
  })
  form.mount()

  form.setFieldValue('shallow', 'Shallow')
  form.setFieldValue('nested.arr[0].name', 'nested-arr')
  form.setFieldValue('nested.arr[1].test', 'array-test-changed')

  expect(form.state.values.shallow).toEqual('Shallow')
  expect(form.state.values.nested.arr[0]?.name).toEqual('nested-arr')
  expect(form.state.values.nested.arr[1]?.test).toEqual('array-test-changed')

  form.resetField('shallow')
  expect(form.state.values.shallow).toEqual('')

  form.resetField('nested.arr[0].name')
  expect(form.state.values.nested.arr[0]?.name).toEqual('')
  expect(form.state.values.nested.arr[1]?.test).toEqual('array-test-changed')
})

it('should preserve nested fields on resetField if defaultValues is not provided', () => {
  const state = {
    shallow: '',
    nested: {
      field: {
        name: '',
      },
    },
  }

  const form = new FormApi({
    defaultState: { values: state },
  })
  form.mount()

  form.setFieldValue('shallow', 'Shallow')
  form.setFieldValue('nested.field.name', 'Nested')

  expect(form.state.values.shallow).toEqual('Shallow')
  expect(form.state.values.nested.field.name).toEqual('Nested')

  form.resetField('shallow')
  expect(form.state.values.shallow).toEqual('Shallow')

  form.resetField('nested.field.name')
  expect(form.state.values.nested.field.name).toEqual('Nested')
})

it('should reset nested fields', () => {
  const defaultValues = {
    shallow: '',
    nested: {
      field: {
        name: '',
      },
    },
  }

  const form = new FormApi({
    defaultValues,
  })
  form.mount()

  form.setFieldValue('shallow', 'Shallow')
  form.setFieldValue('nested.field.name', 'Nested')

  expect(form.state.values.shallow).toEqual('Shallow')
  expect(form.state.values.nested.field.name).toEqual('Nested')

  form.resetField('shallow')
  expect(form.state.values.shallow).toEqual('')

  form.resetField('nested.field.name')
  expect(form.state.values.nested.field.name).toEqual('')
})

it('should preserve nested fields on resetField if defaultValues is not provided', () => {
  const state = {
    shallow: '',
    nested: {
      field: {
        name: '',
      },
    },
  }

  const form = new FormApi({
    defaultState: { values: state },
  })
  form.mount()

  form.setFieldValue('shallow', 'Shallow')
  form.setFieldValue('nested.field.name', 'Nested')

  expect(form.state.values.shallow).toEqual('Shallow')
  expect(form.state.values.nested.field.name).toEqual('Nested')

  form.resetField('shallow')
  expect(form.state.values.shallow).toEqual('Shallow')

  form.resetField('nested.field.name')
  expect(form.state.values.nested.field.name).toEqual('Nested')
})

it('should accept formId and return it', () => {
  const form = new FormApi({
    defaultValues: { age: 0 },
    formId: 'age',
  })
  form.mount()

  expect(form.formId).toEqual('age')
})

it('should call onSubmitInvalid when submitted with onMount error', async () => {
  const onInvalidSpy = vi.fn()

  const form = new FormApi({
    defaultValues: { name: '' },
    validators: {
      onMount: () => ({ name: 'Name is required' }),
    },
    onSubmitInvalid: () => onInvalidSpy(),
  })
  form.mount()

  const field = new FieldApi({ form, name: 'name' })
  field.mount()

  expect(form.state.canSubmit).toBe(false)

  await form.handleSubmit()

  expect(onInvalidSpy).toHaveBeenCalledTimes(1)
})

it('should not run submit validation when canSubmit is false', async () => {
  const onSubmitValidatorSpy = vi
    .fn()
    .mockImplementation(() => 'Submit validation failed')
  const onInvalidSpy = vi.fn()

  const form = new FormApi({
    defaultValues: { name: '' },
    validators: {
      onMount: () => 'Name required',
      onSubmit: () => onSubmitValidatorSpy,
    },
    onSubmitInvalid: () => onInvalidSpy(),
  })
  form.mount()

  const field = new FieldApi({ form, name: 'name' })
  field.mount()

  expect(form.state.canSubmit).toBe(false)

  await form.handleSubmit()

  expect(onSubmitValidatorSpy).not.toHaveBeenCalled()
  expect(onInvalidSpy).toHaveBeenCalledTimes(1)
})

it('should respect canSubmitWhenInvalid option and run validation even when canSubmit is false', async () => {
  const onSubmitValidatorSpy = vi
    .fn()
    .mockImplementation(() => 'Submit validation failed')
  const onInvalidSpy = vi.fn()

  const form = new FormApi({
    defaultValues: { name: '' },
    canSubmitWhenInvalid: true,
    validators: {
      onMount: () => 'Name required',
      onSubmit: () => onSubmitValidatorSpy(),
    },
    onSubmitInvalid: () => onInvalidSpy(),
  })
  form.mount()

  const field = new FieldApi({ form, name: 'name' })
  field.mount()

  expect(form.state.canSubmit).toBe(true)

  await form.handleSubmit()

  expect(onSubmitValidatorSpy).toHaveBeenCalledTimes(1)
  expect(onInvalidSpy).toHaveBeenCalledTimes(1)
})

it('should generate a formId if not provided', () => {
  const form = new FormApi({
    defaultValues: { age: 0 },
  })
  form.mount()

  expect(form.formId.length).toBeGreaterThan(1)
})

describe('form api event client', () => {
  it('should have debug disabled', () => {
    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => {})

    const form = new FormApi({
      defaultValues: {
        name: 'test',
      },
    })

    form.mount()

    expect(logSpy).not.toHaveBeenCalled()

    logSpy.mockRestore()
  })
})

describe('form transform', () => {
  it('should transform state values on first load', async () => {
    const form = new FormApi({
      defaultValues: {
        name: 'test',
      },
      transform: (baseForm) => {
        return mergeForm(baseForm as AnyFormApi, {
          values: {
            name: 'Another',
          },
        })
      },
    })

    form.mount()

    expect(form.state.values.name).toBe('Another')
  })

  it('should transform form error map on first load', async () => {
    const form = new FormApi({
      defaultValues: {
        name: 'test',
      },
      transform: (baseForm) => {
        return mergeForm(baseForm as AnyFormApi, {
          errorMap: {
            onChange: 'Error',
          },
        })
      },
    })

    form.mount()

    expect(form.state.errorMap.onChange).toBe('Error')
  })

  it('should transform fields error map on first load', async () => {
    const form = new FormApi({
      defaultValues: {
        name: 'test',
      },
      transform: (baseForm) => {
        return mergeForm(baseForm as AnyFormApi, {
          errorMap: {
            onChange: { fields: { name: 'Error' } },
          },
        })
      },
    })

    form.mount()

    const field = new FieldApi({
      name: 'name',
      form,
    })

    field.mount()

    expect(field.state.meta.errorMap.onChange).toBe('Error')
  })

  it('should preserve field-level blur error source when form and field return same error', () => {
    const form = new FormApi({
      defaultValues: { name: '' },
      validators: {
        onBlur: ({ value }) =>
          value.name.length < 2
            ? { fields: { name: 'Required' } }
            : undefined,
      },
    })
    const field = new FieldApi({
      form,
      name: 'name',
      validators: {
        onBlur: ({ value }) => (value.length < 2 ? 'Required' : undefined),
      },
    })

    form.mount()
    field.mount()

    field.handleBlur()
    expect(field.state.meta.errorMap.onBlur).toBe('Required')
    expect(field.state.meta.errorSourceMap.onBlur).toBe('field')

    field.handleChange('a')
    expect(field.state.meta.errorMap.onBlur).toBe('Required')
    expect(field.state.meta.errorSourceMap.onBlur).toBe('field')

    field.handleChange('ab')
    expect(field.state.meta.errorMap.onBlur).toBeUndefined()
    expect(field.state.meta.errorSourceMap.onBlur).toBeUndefined()
  })

  it('should keep form-level blur errors on change while still invalid and clear once valid', () => {
    const form = new FormApi({
      defaultValues: { name: 'a' },
      validators: {
        onBlur: ({ value }) =>
          value.name.length < 3
            ? {
                form: 'Form invalid',
                fields: { name: 'Too short' },
              }
            : undefined,
      },
    })
    const field = new FieldApi({ form, name: 'name' })

    form.mount()
    field.mount()

    field.handleBlur()
    expect(form.state.errorMap.onBlur).toBe('Form invalid')
    expect(field.state.meta.errorMap.onBlur).toBe('Too short')

    field.handleChange('ab')
    expect(form.state.errorMap.onBlur).toBe('Form invalid')
    expect(field.state.meta.errorMap.onBlur).toBe('Too short')

    field.handleChange('abc')
    expect(form.state.errorMap.onBlur).toBeUndefined()
    expect(field.state.meta.errorMap.onBlur).toBeUndefined()
  })

  it('should skip non-blur validators during stale blur validation', () => {
    const onDynamic = vi.fn(() => 'Dynamic error')
    const form = new FormApi({
      defaultValues: { name: '' },
      validationLogic: revalidateLogic({ mode: 'blur' }),
      validators: {
        onBlur: () => 'Blur error',
        onDynamic,
      },
    })

    form.mount()

    const { formError } = form.runFormBlurValidatorsForStaleCheck()

    expect(formError).toBe('Blur error')
    expect(onDynamic).not.toHaveBeenCalled()
  })

  it('should clear resolved form-sourced blur errors on sibling fields on change', () => {
    const form = new FormApi({
      defaultValues: { first: '', second: '' },
      validators: {
        onBlur: ({ value }) =>
          value.first
            ? undefined
            : { fields: { first: 'First invalid', second: 'Second invalid' } },
      },
    })
    const first = new FieldApi({ form, name: 'first' })
    const second = new FieldApi({ form, name: 'second' })

    form.mount()
    first.mount()
    second.mount()

    first.handleBlur()
    expect(first.state.meta.errorMap.onBlur).toBe('First invalid')
    expect(second.state.meta.errorMap.onBlur).toBe('Second invalid')
    expect(second.state.meta.errorSourceMap.onBlur).toBe('form')

    first.handleChange('valid')
    expect(first.state.meta.errorMap.onBlur).toBeUndefined()
    expect(second.state.meta.errorMap.onBlur).toBeUndefined()
    expect(second.state.meta.errorSourceMap.onBlur).toBeUndefined()
  })

  it('should recheck form-sourced blur errors even when onChange reports an error', () => {
    const form = new FormApi({
      defaultValues: { password: 'a', confirm: 'b' },
      validators: {
        onBlur: ({ value }) =>
          value.password !== value.confirm
            ? { fields: { confirm: 'Must match' } }
            : undefined,
      },
    })
    const password = new FieldApi({
      form,
      name: 'password',
      validators: {
        onChange: ({ value }) => (value.length < 4 ? 'Too short' : undefined),
      },
    })
    const confirm = new FieldApi({ form, name: 'confirm' })

    form.mount()
    password.mount()
    confirm.mount()

    confirm.handleBlur()
    expect(confirm.state.meta.errorMap.onBlur).toBe('Must match')

    password.handleChange('b')
    expect(password.state.meta.errorMap.onChange).toBe('Too short')
    expect(confirm.state.meta.errorMap.onBlur).toBeUndefined()
    expect(confirm.state.meta.errorSourceMap.onBlur).toBeUndefined()
  })

  it('should clear resolved form-sourced blur errors on unmounted fields', () => {
    const form = new FormApi({
      defaultValues: { active: '', unmounted: '' },
      validators: {
        onBlur: ({ value }) =>
          value.active ? undefined : { fields: { unmounted: 'Stale error' } },
      },
    })
    const active = new FieldApi({ form, name: 'active' })

    form.mount()
    active.mount()
    const unmounted = new FieldApi({ form, name: 'unmounted' })
    const unmount = unmounted.mount()
    unmount()
    active.handleBlur()
    expect(form.state.fieldMeta.unmounted?.errorMap.onBlur).toBe('Stale error')
    expect(form.state.fieldMeta.unmounted?.errorSourceMap.onBlur).toBe('form')

    active.handleChange('ok')
    expect(form.state.fieldMeta.unmounted?.errorMap.onBlur).toBeUndefined()
    expect(form.state.fieldMeta.unmounted?.errorSourceMap.onBlur).toBeUndefined()
  })

  it('should respect skipFormValidation during stale blur checks', () => {
    const onBlur = vi.fn(() => undefined)
    const form = new FormApi({
      defaultValues: { name: '' },
      validators: { onBlur },
    })
    const field = new FieldApi({ form, name: 'name' })

    form.mount()
    field.mount()
    form.setFieldMeta('name', (prev) => ({
      ...prev,
      isTouched: true,
      errorMap: { ...prev.errorMap, onBlur: 'Existing blur error' },
      errorSourceMap: { ...prev.errorSourceMap, onBlur: 'form' },
      _blurErrorOwner: 'sync',
    }))

    field.validate('change', { skipFormValidation: true })
    expect(onBlur).not.toHaveBeenCalled()
    expect(field.state.meta.errorMap.onBlur).toBe('Existing blur error')
  })

  it('should not hijack manual or async blur error ownership during form sync blur validation', async () => {
    const form = new FormApi({
      defaultValues: { a: '', b: '' },
      validators: {
        onBlur: () => undefined,
      },
    })
    const a = new FieldApi({
      form,
      name: 'a',
      validators: {
        onBlur: ({ value }): string | undefined =>
          value === 'bad' ? 'Sync blur' : undefined,
        onBlurAsync: async () => undefined,
      },
    })
    const b = new FieldApi({ form, name: 'b' })

    form.mount()
    a.mount()
    b.mount()

    a.setErrorMap({ onBlur: 'Server blur error' })
    b.handleBlur()
    a.handleChange('ok')
    expect(a.state.meta.errorMap.onBlur).toBe('Server blur error')
    expect(a.state.meta._blurErrorOwner).toBe('manual')

    form.setFieldMeta('a', (prev) => ({
      ...prev,
      errorMap: { ...prev.errorMap, onBlur: 'Async blur error' },
      errorSourceMap: { ...prev.errorSourceMap, onBlur: 'field' },
      _blurErrorOwner: 'async',
    }))
    b.handleBlur()
    a.handleChange('ok2')
    expect(a.state.meta.errorMap.onBlur).toBe('Async blur error')
    expect(a.state.meta._blurErrorOwner).toBe('async')
  })

  it('should clear stale form error source when field.setErrorMap sets onBlur', () => {
    const form = new FormApi({
      defaultValues: { a: '', b: '' },
      validators: {
        onBlur: ({ value }) => (value.a ? undefined : { fields: { a: 'Form blur' } }),
      },
    })
    const a = new FieldApi({ form, name: 'a' })
    const b = new FieldApi({ form, name: 'b' })

    form.mount()
    a.mount()
    b.mount()

    a.handleBlur()
    expect(a.state.meta.errorSourceMap.onBlur).toBe('form')

    a.setErrorMap({ onBlur: 'Manual blur' })
    expect(a.state.meta.errorSourceMap.onBlur).toBeUndefined()
    expect(a.state.meta._blurErrorOwner).toBe('manual')

    a.setValue('filled')
    b.handleBlur()
    expect(a.state.meta.errorMap.onBlur).toBe('Manual blur')
  })

  it('should preserve _blurErrorOwner across form.update when untouched', () => {
    const form = new FormApi({
      defaultValues: { name: '' },
      validators: {
        onBlur: ({ value }) => (value.name ? undefined : 'Form required'),
      },
    })
    form.mount()
    form.validate('blur')
    expect(form.state.errorMap.onBlur).toBe('Form required')
    expect(form.state._blurErrorOwner).toBe('sync')

    form.update({
      defaultValues: { name: 'updated' },
      validators: {
        onBlur: ({ value }) => (value.name ? undefined : 'Form required'),
      },
    })
    expect(form.state._blurErrorOwner).toBe('sync')
  })

  it('should clear field-level sync onBlur errors on change once valid', () => {
    const form = new FormApi({ defaultValues: { name: '' } })
    const field = new FieldApi({
      form,
      name: 'name',
      validators: {
        onBlur: ({ value }) => (value.length < 3 ? 'Too short' : undefined),
      },
    })

    form.mount()
    field.mount()

    field.handleBlur()
    expect(field.state.meta.errorMap.onBlur).toBe('Too short')
    expect(field.state.meta.errorSourceMap.onBlur).toBe('field')
    expect(field.state.meta._blurErrorOwner).toBe('sync')

    field.handleChange('ab')
    expect(field.state.meta.errorMap.onBlur).toBe('Too short')
    expect(field.state.meta.errorSourceMap.onBlur).toBe('field')
    expect(field.state.meta._blurErrorOwner).toBe('sync')

    field.handleChange('abc')
    expect(field.state.meta.errorMap.onBlur).toBeUndefined()
    expect(field.state.meta.errorSourceMap.onBlur).toBeUndefined()
    expect(field.state.meta._blurErrorOwner).toBeUndefined()
  })

  it('should hand off cleared field-level sync onBlur errors to form-sourced errors', () => {
    const form = new FormApi({
      defaultValues: { name: '' },
      validators: {
        onBlur: ({ value }) =>
          value.name.length < 4
            ? {
                form: 'Form invalid',
                fields: { name: 'Form field error' },
              }
            : undefined,
      },
    })
    const field = new FieldApi({
      form,
      name: 'name',
      validators: {
        onBlur: ({ value }) => (value.length < 2 ? 'Field error' : undefined),
      },
    })

    form.mount()
    field.mount()

    field.handleBlur()
    expect(form.state.errorMap.onBlur).toBe('Form invalid')
    expect(field.state.meta.errorMap.onBlur).toBe('Field error')
    expect(field.state.meta.errorSourceMap.onBlur).toBe('field')
    expect(field.state.meta._blurErrorOwner).toBe('sync')

    field.handleChange('ab')
    expect(field.state.meta.errorMap.onBlur).toBe('Form field error')
    expect(field.state.meta.errorSourceMap.onBlur).toBe('form')
    expect(field.state.meta._blurErrorOwner).toBe('sync')
    expect(form.state.errorMap.onBlur).toBe('Form invalid')

    field.handleChange('abcd')
    expect(field.state.meta.errorMap.onBlur).toBeUndefined()
    expect(field.state.meta.errorSourceMap.onBlur).toBeUndefined()
    expect(field.state.meta._blurErrorOwner).toBeUndefined()
    expect(form.state.errorMap.onBlur).toBeUndefined()
    expect(form.state._blurErrorOwner).toBeUndefined()
  })

  it('should not clear form-level or field-level onBlurAsync errors on change', async () => {
    vi.useFakeTimers()
    try {
      const form = new FormApi({
        defaultValues: { name: '' },
        validators: {
          onBlurAsync: async ({ value }) =>
            value.name ? undefined : 'Async form error',
        },
      })
      const field = new FieldApi({
        form,
        name: 'name',
        validators: {
          onBlurAsync: async ({ value }) =>
            value ? undefined : 'Async field error',
        },
      })

      form.mount()
      field.mount()

      field.handleBlur()
      await vi.runAllTimersAsync()

      expect(form.state.errorMap.onBlur).toBe('Async form error')
      expect(form.state._blurErrorOwner).toBe('async')
      expect(field.state.meta.errorMap.onBlur).toBe('Async field error')
      expect(field.state.meta.errorSourceMap.onBlur).toBe('field')
      expect(field.state.meta._blurErrorOwner).toBe('async')

      field.handleChange('valid')
      await vi.runAllTimersAsync()

      expect(form.state.errorMap.onBlur).toBe('Async form error')
      expect(form.state._blurErrorOwner).toBe('async')
      expect(field.state.meta.errorMap.onBlur).toBe('Async field error')
      expect(field.state.meta.errorSourceMap.onBlur).toBe('field')
      expect(field.state.meta._blurErrorOwner).toBe('async')
    } finally {
      vi.useRealTimers()
    }
  })

  it('should not clear manually set onBlur errors on change', () => {
    const form = new FormApi({ defaultValues: { name: '' } })
    const field = new FieldApi({ form, name: 'name' })

    form.mount()
    field.mount()

    form.setErrorMap({ onBlur: 'Form manual error' } as never)
    field.setErrorMap({ onBlur: 'Field manual error' } as never)

    expect(form.state._blurErrorOwner).toBe('manual')
    expect(field.state.meta._blurErrorOwner).toBe('manual')

    field.handleChange('valid')

    expect(form.state.errorMap.onBlur).toBe('Form manual error')
    expect(form.state._blurErrorOwner).toBe('manual')
    expect(field.state.meta.errorMap.onBlur).toBe('Field manual error')
    expect(field.state.meta._blurErrorOwner).toBe('manual')
  })

  it('should clear a linked field sync onBlur error when its dependency resolves on change', () => {
    const form = new FormApi({
      defaultValues: { password: 'a', confirm: 'b' },
    })
    const password = new FieldApi({ form, name: 'password' })
    const confirm = new FieldApi({
      form,
      name: 'confirm',
      validators: {
        onChangeListenTo: ['password'],
        onBlur: ({ value, fieldApi }) =>
          value === fieldApi.form.getFieldValue('password')
            ? undefined
            : 'Passwords do not match',
      },
    })

    form.mount()
    password.mount()
    confirm.mount()

    confirm.handleBlur()
    expect(confirm.state.meta.errorMap.onBlur).toBe('Passwords do not match')
    expect(confirm.state.meta.errorSourceMap.onBlur).toBe('field')
    expect(confirm.state.meta._blurErrorOwner).toBe('sync')

    password.handleChange('b')
    expect(confirm.state.meta.errorMap.onBlur).toBeUndefined()
    expect(confirm.state.meta.errorSourceMap.onBlur).toBeUndefined()
    expect(confirm.state.meta._blurErrorOwner).toBeUndefined()
  })

  it('should clear array field sync onBlur errors and preserve owner across meta shifts', () => {
    const form = new FormApi({
      defaultValues: { items: [{ name: '' }, { name: 'ok' }] },
    })
    new FieldApi({ form, name: 'items' }).mount()
    const item0 = new FieldApi({
      form,
      name: 'items[0].name',
      validators: {
        onBlur: ({ value }) =>
          value.length < 2 ? 'Name required' : undefined,
      },
    })
    const item1 = new FieldApi({
      form,
      name: 'items[1].name',
      validators: {
        onBlur: ({ value }) =>
          value.length < 2 ? 'Name required' : undefined,
      },
    })

    form.mount()
    item0.mount()
    item1.mount()

    item0.handleBlur()
    expect(item0.state.meta.errorMap.onBlur).toBe('Name required')
    expect(item0.state.meta.errorSourceMap.onBlur).toBe('field')
    expect(item0.state.meta._blurErrorOwner).toBe('sync')

    form.swapFieldValues('items', 0, 1, { dontValidate: true })

    expect(
      form.state.fieldMeta['items[0].name']?.errorMap.onBlur,
    ).toBeUndefined()
    expect(form.state.fieldMeta['items[1].name']?.errorMap.onBlur).toBe(
      'Name required',
    )
    expect(form.state.fieldMeta['items[1].name']?._blurErrorOwner).toBe('sync')

    form.setFieldValue('items[1].name', 'valid')

    expect(
      form.state.fieldMeta['items[1].name']?.errorMap.onBlur,
    ).toBeUndefined()
    expect(
      form.state.fieldMeta['items[1].name']?.errorSourceMap.onBlur,
    ).toBeUndefined()
    expect(
      form.state.fieldMeta['items[1].name']?._blurErrorOwner,
    ).toBeUndefined()
  })
})
