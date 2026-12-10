import React from 'react'
import { z } from 'zod'
import { useForm } from '../../../src'
import type { StandardSchemaV1 } from '../../../src'

const issues = [
  { message: 'Invalid item', path: ['other', 0] },
  { message: 'Check value' },
]
const schema: StandardSchemaV1<string> = {
  '~standard': { version: 1, vendor: 'test', validate: () => ({ issues }) },
}

export function FieldSchemaParsing({ async }: { async: boolean }) {
  const form = useForm({ defaultValues: { name: ' Alice ', other: '' } })
  return (
    <>
      <button onClick={() => form.handleSubmit()}>Submit</button>
      <form.Field
        name="name"
        validators={[
          {
            run: ({ parseWithSchema, parseWithSchemaAsync }) =>
              async
                ? parseWithSchemaAsync(schema).then((result) => result.errors)
                : parseWithSchema(schema).errors,
          },
        ]}
      >
        {(field) => (
          <output aria-label="Name errors">
            {JSON.stringify(field.errors)}
          </output>
        )}
      </form.Field>
      <form.Field name="other">
        {(field) => (
          <output aria-label="Other errors">
            {JSON.stringify(field.errors)}
          </output>
        )}
      </form.Field>
      <form.Subscribe selector={(state) => state.errors}>
        {(errors) => (
          <output aria-label="Form errors">{JSON.stringify(errors)}</output>
        )}
      </form.Subscribe>
    </>
  )
}

export function FieldParsedValue({
  onParsed,
}: {
  onParsed: (value: number) => void
}) {
  const form = useForm({ defaultValues: { name: ' Alice ' } })
  return (
    <>
      <button onClick={() => form.handleSubmit()}>Submit</button>
      <form.Field
        name="name"
        validators={[
          {
            run: async ({ parseWithSchemaAsync }) => {
              const result = await parseWithSchemaAsync(
                z
                  .string()
                  .trim()
                  .transform((value) => value.length),
                ' Bob ',
              )
              if (result.errors) return result.errors
              onParsed(result.value)
              return undefined
            },
          },
        ]}
      >
        {(field) => (
          <output aria-label="Name value">{JSON.stringify(field.value)}</output>
        )}
      </form.Field>
    </>
  )
}
