import React from 'react'
import { expectTypeOf } from 'vitest'
import { useForm } from '../../../src'

type Details = { name: string } | { count: number }

function FieldValues() {
  const form = useForm({
    defaultValues: {
      name: '',
      status: 'draft' as 'draft' | 'sent',
      optional: undefined as { name: string } | null | undefined,
      details: { name: '' } as Details,
      rows: [] as Array<{ name: string }>,
      records: {} as Record<
        string,
        { name: string; nested: { count: number } }
      >,
    },
  })

  expectTypeOf(form.getFieldValue('status')).toEqualTypeOf<'draft' | 'sent'>()
  expectTypeOf(form.getFieldValue('optional')).toEqualTypeOf<
    { name: string } | null | undefined
  >()
  expectTypeOf(form.getFieldValue('optional.name')).toEqualTypeOf<
    string | undefined
  >()
  expectTypeOf(form.getFieldValue('details.name')).toEqualTypeOf<
    string | undefined
  >()
  expectTypeOf(form.getFieldValue('details.count')).toEqualTypeOf<
    number | undefined
  >()
  expectTypeOf(form.getFieldValue('rows[0].name')).toEqualTypeOf<string>()
  expectTypeOf(form.getFieldValue('records.first.name')).toEqualTypeOf<string>()
  expectTypeOf(
    form.getFieldValue('records.first.nested.count'),
  ).toEqualTypeOf<number>()

  form.setFieldValue('status', (status) => {
    expectTypeOf(status).toEqualTypeOf<'draft' | 'sent'>()
    return 'sent'
  })
  // @ts-expect-error direct field names retain their literal value types
  form.setFieldValue('status', 'missing')
  // @ts-expect-error nested paths still require the matching value type
  form.setFieldValue('records.first.nested.count', '')

  return (
    <>
      <form.Field name="status">
        {(field) => {
          expectTypeOf(field.value).toEqualTypeOf<'draft' | 'sent'>()
          return null
        }}
      </form.Field>
      <form.Field name="details.name">
        {(field) => {
          expectTypeOf(field.value).toEqualTypeOf<string | undefined>()
          return null
        }}
      </form.Field>
      <form.FormGroup name="details">
        {(group) => (
          <group.Field name="count">
            {(field) => {
              expectTypeOf(field.value).toEqualTypeOf<number | undefined>()
              return null
            }}
          </group.Field>
        )}
      </form.FormGroup>
    </>
  )
}

void FieldValues
