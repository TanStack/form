import React, { useState } from 'react'
import { useForm } from '../../../src'
import type { StandardSchemaV1 } from '../../../src'

type Values = {
  items: Array<{ name: string }> | Record<string, { name: string }>
}
const schema: StandardSchemaV1<Values> = {
  '~standard': {
    version: 1,
    vendor: 'test',
    validate: () => ({
      issues: [{ message: 'Required', path: ['items', '0', 'name'] }],
    }),
  },
}

export function ParsingInput({ async }: { async: boolean }) {
  const [inspection, setInspection] = useState('')
  const form = useForm({
    defaultValues: { items: { '0': { name: '' } } } as Values,
    validators: [
      {
        run: async ({ parseWithSchema, parseWithSchemaAsync }) => {
          const input = { items: [{ name: '' }] }
          const result = async
            ? await parseWithSchemaAsync(schema, input)
            : parseWithSchema(schema, input)
          setInspection(JSON.stringify(result))
          return result.errors
        },
      },
    ],
  })
  return (
    <>
      <button onClick={() => form.handleSubmit()}>Submit</button>
      <output aria-label="Parsed result">{inspection}</output>
      <form.Subscribe selector={(state) => state.values}>
        {(values) => (
          <output aria-label="Values">{JSON.stringify(values)}</output>
        )}
      </form.Subscribe>
    </>
  )
}

export function MountSchemaParsing() {
  const form = useForm({
    defaultValues: { name: '' },
    validators: [
      {
        triggers: ['mount'],
        fieldErrorTarget: 'self',
        run: ({ parseWithSchema }) =>
          parseWithSchema({
            '~standard': {
              version: 1,
              vendor: 'test',
              validate: () => ({
                issues: [{ message: 'Required', path: ['name'] }],
              }),
            },
          }).errors,
      },
    ],
  })
  return (
    <form.Subscribe selector={(state) => state.errors}>
      {(errors) => (
        <output aria-label="Mount errors">{JSON.stringify(errors)}</output>
      )}
    </form.Subscribe>
  )
}
