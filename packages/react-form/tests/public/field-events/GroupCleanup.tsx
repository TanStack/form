import React from 'react'
import { useForm } from '../../../src'

export function GroupCleanup({ pending }: { pending: Promise<string> }) {
  const form = useForm({
    defaultValues: { group: { a: '', b: '', c: '' } },
  })
  return (
    <>
      <form.FormGroup
        name="group"
        validators={[
          { triggers: ['change'], run: () => pending },
          {
            triggers: ['mount', 'change'],
            bailIfInvalid: true,
            run: () => ({ fields: { a: 'A', b: 'B', c: 'C' } }),
          },
        ]}
      >
        {(group) => (
          <>
            <group.Field
              name="a"
              listeners={[
                {
                  triggers: ['change'],
                  run: ({ formApi }) => formApi.setFieldValue('group.b', '2'),
                },
              ]}
            >
              {(field) => (
                <>
                  <button onClick={() => field.handleChange('1')}>Edit</button>
                  <output aria-label="A">
                    {field.errors.map((e) => e.message).join()}
                  </output>
                </>
              )}
            </group.Field>
            <group.Field name="b">
              {(field) => (
                <output aria-label="B">
                  {field.errors.map((e) => e.message).join()}
                </output>
              )}
            </group.Field>
            <group.Field name="c">
              {(field) => (
                <output aria-label="C">
                  {field.errors.map((e) => e.message).join()}
                </output>
              )}
            </group.Field>
            <group.Subscribe selector={(s) => s.isValidating}>
              {(validating) => (
                <output aria-label="Pending">{String(validating)}</output>
              )}
            </group.Subscribe>
          </>
        )}
      </form.FormGroup>
    </>
  )
}
