import React from 'react'
import { useForm } from '../../../src'

export function GroupFieldValidatorOwners() {
  const form = useForm({
    defaultValues: {
      budget: 100,
      details: { name: 'Ada', aliases: ['initial'] },
    },
  })

  return (
    <>
      <form.Field name="budget">
        {(field) => (
          <label>
            Budget
            <input
              type="number"
              value={field.value}
              onChange={(event) =>
                field.handleChange(event.target.valueAsNumber)
              }
            />
          </label>
        )}
      </form.Field>
      <form.FormGroup name="details">
        {(group) => (
          <>
            <group.Field
              name="name"
              errorVisibility={() => true}
              validators={[
                {
                  triggers: ['change'],
                  watchFields: ['aliases'],
                  run: ({ formApi, fieldApi, value }) =>
                    `${value}: ${formApi.getFieldValue('budget')}, ${fieldApi.form.getFieldValue('details.aliases').join(', ')}`,
                },
              ]}
            >
              {(field) => (
                <>
                  <label>
                    Name
                    <input
                      value={field.value}
                      onChange={(event) =>
                        field.handleChange(event.target.value)
                      }
                    />
                  </label>
                  <output aria-label="Name validation">
                    {field.errors.map((error) => error.message).join('; ') ||
                      'None'}
                  </output>
                </>
              )}
            </group.Field>
            <group.ArrayField
              name="aliases"
              subscribeToMeta
              errorVisibility={() => true}
              validators={[
                {
                  triggers: ['change'],
                  watchFields: ['name'],
                  run: ({ formApi, fieldApi, value }) =>
                    `${value.join(', ')}: ${formApi.getFieldValue('details.name')}, ${fieldApi.form.getFieldValue('budget')}`,
                },
              ]}
            >
              {(field) => (
                <>
                  <button onClick={() => field.pushValue('added')}>
                    Add alias
                  </button>
                  <output aria-label="Alias validation">
                    {field.errors.map((error) => error.message).join('; ') ||
                      'None'}
                  </output>
                </>
              )}
            </group.ArrayField>
          </>
        )}
      </form.FormGroup>
    </>
  )
}
