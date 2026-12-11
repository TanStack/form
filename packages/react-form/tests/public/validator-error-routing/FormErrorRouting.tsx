import React, { useState } from 'react'
import { useForm } from '../../../src'
import type { FieldErrorTarget, StandardSchemaV1 } from '../../../src'

const issues = [
  { message: 'Name A', path: ['name'] },
  { message: 'Check details' },
  { message: 'Email A', path: ['email'] },
  { message: 'Name B', path: ['name'] },
]

const schema: StandardSchemaV1<{ name: string; email: string; extra: string }> =
  {
    '~standard': {
      version: 1,
      vendor: 'routing-test',
      validate: () => ({ issues }),
    },
  }

export function FormErrorRouting({
  target,
  source,
}: {
  target?: FieldErrorTarget
  source:
    | 'schema'
    | 'parsed'
    | 'edited'
    | 'mutable'
    | 'plain'
    | 'ordinary'
    | 'parseWithSchema'
    | 'parseWithSchemaAsync'
    | 'editedSchema'
}) {
  const [result, setResult] = useState('')
  const [inspection, setInspection] = useState('')
  const form = useForm({
    defaultValues: { name: '', email: '', extra: '' },
    validators: [
      {
        fieldErrorTarget: target,
        triggers: ['change'],
        run:
          source === 'schema'
            ? schema
            : ({ createErrorMap, parseWithSchema, parseWithSchemaAsync }) => {
                if (source === 'parseWithSchemaAsync') {
                  return parseWithSchemaAsync(schema).then(
                    (parsed) => parsed.errors,
                  )
                }
                if (source === 'parseWithSchema') {
                  return parseWithSchema(schema).errors
                }
                if (source === 'editedSchema') {
                  const parsed = parseWithSchema(schema)
                  if (!parsed.errors) return undefined
                  const errors = parsed.errors
                  setInspection(JSON.stringify(errors))
                  errors.addFormError('Added form error')
                  delete errors.fields.email
                  delete errors.fields.name
                  errors.addFieldError('extra', 'Extra error')
                  errors.addFieldError('name', 'Replacement name')
                  return errors
                }
                if (source === 'ordinary') return issues
                if (source === 'parsed' || source === 'edited') {
                  const parsed = parseWithSchema(schema)
                  if (!parsed.errors) return undefined
                  const errors = parsed.errors
                  setInspection(JSON.stringify(errors))
                  if (source === 'edited') {
                    errors.form.push({ message: 'Added form error' })
                    delete errors.fields.email
                    delete errors.fields.name
                    errors.fields.extra = [{ message: 'Extra error' }]
                    errors.fields.name = [{ message: 'Replacement name' }]
                  }
                  return errors
                }
                if (source === 'mutable') {
                  const errors = createErrorMap()
                  errors.addFormError('Check details')
                  errors.addFieldError('name', ['Name A', 'Name B'])
                  errors.addFieldError('email', 'Email A')
                  return errors
                }
                return {
                  form: 'Check details',
                  fields: { name: ['Name A', 'Name B'], email: 'Email A' },
                }
              },
      },
    ],
  })

  return (
    <>
      <button
        onClick={async () =>
          setResult(JSON.stringify(await form.validate('change')))
        }
      >
        Validate form
      </button>
      <output aria-label="Validation result">{result}</output>
      <output aria-label="Parsed map">{inspection}</output>
      <form.Subscribe selector={(state) => state.errors}>
        {(errors) => (
          <output aria-label="Owner errors">{JSON.stringify(errors)}</output>
        )}
      </form.Subscribe>
      <form.Field name="name">
        {(field) => (
          <output aria-label="Name errors">
            {JSON.stringify(field.errors)}
          </output>
        )}
      </form.Field>
      <form.Field name="email">
        {(field) => (
          <output aria-label="Email errors">
            {JSON.stringify(field.errors)}
          </output>
        )}
      </form.Field>
      <form.Field name="extra">
        {(field) => (
          <output aria-label="Extra errors">
            {JSON.stringify(field.errors)}
          </output>
        )}
      </form.Field>
    </>
  )
}
