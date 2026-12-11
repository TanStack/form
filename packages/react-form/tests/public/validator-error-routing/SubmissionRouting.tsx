import React, { useState } from 'react'
import { z } from 'zod'
import { useForm } from '../../../src'
import type { StandardSchemaV1 } from '../../../src'

const schema = z
  .object({ name: z.string() })
  .transform(({ name }) => name.trim())

const submissionSchema: StandardSchemaV1<{ name: string }> = {
  '~standard': {
    version: 1,
    vendor: 'routing-test',
    validate: () => ({
      issues: [
        { message: 'Submission error' },
        { message: 'Name required', path: ['name'] },
      ],
    }),
  },
}

export function FormSubmissionRouting({ parsed }: { parsed: boolean }) {
  const [outputs, setOutputs] = useState('')
  const form = useForm({
    defaultValues: { name: ' Alice ' },
    validators: [
      {
        fieldErrorTarget: 'self',
        run: ({ createOutput }) =>
          createOutput({ fields: { name: 'Output data' } }),
      },
      {
        fieldErrorTarget: 'field-and-self',
        run: ({ createErrorMap }) => createErrorMap(),
      },
      { fieldErrorTarget: 'self', run: schema },
    ],
    onSubmit: ({
      validatorOutputs,
      parseWithSchema,
      createValidationError,
    }) => {
      setOutputs(JSON.stringify(validatorOutputs))
      if (parsed) {
        return parseWithSchema(submissionSchema).errors
      }
      return createValidationError({
        form: 'Submission error',
        fields: { name: 'Name required' },
      })
    },
  })

  return (
    <>
      <button onClick={() => form.handleSubmit()}>Submit</button>
      <output aria-label="Validator outputs">{outputs}</output>
      <form.Subscribe selector={(state) => state.errors}>
        {(errors) => (
          <output aria-label="Owner errors">{JSON.stringify(errors)}</output>
        )}
      </form.Subscribe>
      <form.Field name="name">
        {(field) => (
          <>
            <output aria-label="Name errors">
              {JSON.stringify(field.errors)}
            </output>
            <output aria-label="Name value">
              {JSON.stringify(field.value)}
            </output>
          </>
        )}
      </form.Field>
    </>
  )
}

export function GroupSubmissionRouting({ parsed }: { parsed: boolean }) {
  const [outputs, setOutputs] = useState('')
  const form = useForm({ defaultValues: { details: { name: ' Alice ' } } })

  return (
    <form.FormGroup
      name="details"
      validators={[
        {
          fieldErrorTarget: 'self',
          run: ({ createOutput }) =>
            createOutput({ fields: { name: 'Output data' } }),
        },
        {
          fieldErrorTarget: 'field-and-self',
          run: ({ createErrorMap }) => createErrorMap(),
        },
        { fieldErrorTarget: 'self', run: schema },
      ]}
      onSubmit={({
        validatorOutputs,
        parseWithSchema,
        createValidationError,
      }) => {
        setOutputs(JSON.stringify(validatorOutputs))
        if (parsed) {
          return parseWithSchema(submissionSchema).errors
        }
        return createValidationError({
          form: 'Submission error',
          fields: { name: 'Name required' },
        })
      }}
    >
      {(group) => (
        <>
          <button onClick={() => group.handleSubmit()}>Submit</button>
          <output aria-label="Validator outputs">{outputs}</output>
          <group.Subscribe selector={(state) => state.errors}>
            {(errors) => (
              <output aria-label="Owner errors">
                {JSON.stringify(errors)}
              </output>
            )}
          </group.Subscribe>
          <group.Field name="name">
            {(field) => (
              <>
                <output aria-label="Name errors">
                  {JSON.stringify(field.errors)}
                </output>
                <output aria-label="Name value">
                  {JSON.stringify(field.value)}
                </output>
              </>
            )}
          </group.Field>
        </>
      )}
    </form.FormGroup>
  )
}
