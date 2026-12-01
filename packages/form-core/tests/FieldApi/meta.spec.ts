import { describe, expect, it } from 'vitest'
import { InternalFormApi } from '../../src/FormApi/FormApi.lib'

describe('field - meta', () => {
  describe('dirty/touched propagation', () => {
    it('marks parent fields as dirty when a child changes', () => {
      const form = new InternalFormApi({ defaultValues: { a: { b: '' } } })
      const parent = form._getOrCreateFieldApi({ name: 'a' })
      const child = form._getOrCreateFieldApi({ name: 'a.b' })
      child.handleChange('new')
      expect(parent.meta.isDirty).toBe(true)
      expect(parent.meta.isSelfDirty).toBe(false)
      expect(parent.meta.subfields.isSomeDirty).toBe(true)
      expect(parent.meta.subfields.isEveryPristine).toBe(false)
      expect(child.meta.isDirty).toBe(true)
      expect(child.meta.isSelfDirty).toBe(true)
      expect(child.meta.subfields.isSomeDirty).toBe(false)
      expect(child.meta.subfields.isEveryPristine).toBe(true)
    })

    it('keeps self and subfield dirtiness separate when both are dirty', () => {
      const form = new InternalFormApi({ defaultValues: { a: { b: '' } } })
      const parent = form._getOrCreateFieldApi({ name: 'a' })
      const child = form._getOrCreateFieldApi({ name: 'a.b' })

      parent.handleChange({ b: 'parent' })
      child.handleChange('child')

      expect(parent.meta.isSelfDirty).toBe(true)
      expect(parent.meta.subfields.isSomeDirty).toBe(true)
      expect(parent.meta.isDirty).toBe(true)
      expect(parent.meta.isPristine).toBe(false)
    })

    it('marks parent fields as touched when a child changes', () => {
      const form = new InternalFormApi({ defaultValues: { a: { b: '' } } })
      const parent = form._getOrCreateFieldApi({ name: 'a' })
      const child = form._getOrCreateFieldApi({ name: 'a.b' })
      child.handleChange('new')
      expect(parent.meta.isTouched).toBe(true)
      expect(parent.meta.isSelfTouched).toBe(false)
      expect(parent.meta.subfields.isSomeTouched).toBe(true)
      expect(child.meta.isTouched).toBe(true)
      expect(child.meta.isSelfTouched).toBe(true)
      expect(child.meta.subfields.isSomeTouched).toBe(false)
    })

    it('keeps self and subfield touched state separate when both are touched', () => {
      const form = new InternalFormApi({ defaultValues: { a: { b: '' } } })
      const parent = form._getOrCreateFieldApi({ name: 'a' })
      const child = form._getOrCreateFieldApi({ name: 'a.b' })

      parent.handleBlur()
      child.handleBlur()

      expect(parent.meta.isSelfTouched).toBe(true)
      expect(parent.meta.subfields.isSomeTouched).toBe(true)
      expect(parent.meta.isTouched).toBe(true)
    })

    it('does not mark parent as dirty when markAsDirty is false', () => {
      const form = new InternalFormApi({ defaultValues: { a: { b: '' } } })
      const parent = form._getOrCreateFieldApi({ name: 'a' })
      const child = form._getOrCreateFieldApi({ name: 'a.b' })
      child.handleChange('new', { markAsDirty: false })
      expect(parent.meta.isDirty).toBe(false)
    })

    it('propagates dirtiness through multiple levels', () => {
      const form = new InternalFormApi({
        defaultValues: { a: { b: { c: '' } } },
      })
      const grandparent = form._getOrCreateFieldApi({ name: 'a' })
      const parent = form._getOrCreateFieldApi({ name: 'a.b' })
      const child = form._getOrCreateFieldApi({ name: 'a.b.c' })
      child.handleChange('new')
      expect(parent.meta.isDirty).toBe(true)
      expect(grandparent.meta.isDirty).toBe(true)
    })
  })

  describe('Field Meta', () => {
    it('returns default meta for nested fields', () => {
      const form = new InternalFormApi({
        defaultValues: { foo: { bar: '' } },
      })
      const field = form._getOrCreateFieldApi({ name: 'foo.bar' })
      expect(field.meta).toMatchObject({
        errors: [],
        isDirty: false,
        isSelfDirty: false,
        isPristine: true,
        isTouched: false,
        isSelfTouched: false,
        isValid: true,
        isInvalid: false,
        isSelfValid: true,
        isValidating: false,
        subfields: {
          isSomeDirty: false,
          isEveryPristine: true,
          isSomeTouched: false,
          isEveryValid: true,
          isAnyInvalid: false,
        },
      })
    })
  })
})
