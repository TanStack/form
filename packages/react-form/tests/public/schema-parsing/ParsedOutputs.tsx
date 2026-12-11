import React, { useState } from 'react'
import { z } from 'zod'
import { useForm } from '../../../src'

const schema = z
  .object({ name: z.string().trim() })
  .transform(({ name }) => name.length)
const invalidSchema = z.object({ name: z.string().max(0) })

export function ParsedOutputs() {
  const [outputs, setOutputs] = useState('')
  const form = useForm({
    defaultValues: { name: ' Alice ' },
    validators: [
      {
        run: ({ parseWithSchema, createOutput, value }) => {
          const result = parseWithSchema(schema, { ...value, name: ' Bob ' })
          if (result.errors) return result.errors
          return createOutput(result.value)
        },
      },
      {
        run: async ({ parseWithSchemaAsync }) => {
          const result = await parseWithSchemaAsync(schema)
          if (!result.success) return result.errors
          return undefined
        },
      },
      {
        run: ({ parseWithSchema }) => {
          // A failed parse can be inspected and recovered from without reporting it.
          parseWithSchema(invalidSchema)
          const result = parseWithSchema(schema)
          if (result.errors) return result.errors
          return undefined
        },
      },
    ],
    onSubmit: ({ validatorOutputs }) =>
      setOutputs(JSON.stringify(validatorOutputs)),
  })
  return (
    <>
      <button onClick={() => form.handleSubmit()}>Submit</button>
      <output aria-label="Validator outputs">{outputs}</output>
      <form.Field name="name">
        {(field) => (
          <output aria-label="Name value">{JSON.stringify(field.value)}</output>
        )}
      </form.Field>
    </>
  )
}

export function ParsedGroupOutputs() {
  const [outputs, setOutputs] = useState('')
  const form = useForm({ defaultValues: { details: { name: ' Alice ' } } })
  return (
    <form.FormGroup
      name="details"
      validators={[
        {
          run: async ({ parseWithSchemaAsync, createOutput, value }) => {
            const result = await parseWithSchemaAsync(schema, {
              ...value,
              name: ' Bob ',
            })
            if (result.errors) return result.errors
            return createOutput(result.value)
          },
        },
        {
          run: ({ parseWithSchema }) => {
            parseWithSchema(invalidSchema)
            const result = parseWithSchema(schema)
            if (!result.success) return result.errors
            return undefined
          },
        },
        {
          run: async ({ parseWithSchemaAsync }) => {
            const result = await parseWithSchemaAsync(schema)
            if (result.errors) return result.errors
            return undefined
          },
        },
      ]}
      onSubmit={({ validatorOutputs }) =>
        setOutputs(JSON.stringify(validatorOutputs))
      }
    >
      {(group) => (
        <>
          <button onClick={() => group.handleSubmit()}>Submit</button>
          <output aria-label="Validator outputs">{outputs}</output>
          <group.Field name="name">
            {(field) => (
              <output aria-label="Name value">
                {JSON.stringify(field.value)}
              </output>
            )}
          </group.Field>
        </>
      )}
    </form.FormGroup>
  )
}
