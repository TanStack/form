import React from 'react'
import { useForm } from '../../../src'

export function ScopedReset({ report }: { report: (event: string) => void }) {
  const form = useForm({
    defaultValues: {
      name: 'original',
      address: { city: 'Bern', country: 'CH' },
      summary: '',
    },
    validators: [
      {
        triggers: ['mount'],
        run: () => ({ form: 'Root', fields: { name: 'Keep' } }),
      },
      {
        triggers: ['change'],
        run: ({ value }) => report('form ' + value.name),
      },
    ],
  })
  return (
    <>
      <form.Field
        name="name"
        listeners={[
          {
            triggers: ['change'],
            run: ({ fieldApi }) => fieldApi.reset({ keepErrors: true }),
          },
        ]}
        validators={[
          {
            triggers: ['change'],
            run: () => {
              report('field')
              return null
            },
          },
        ]}
      >
        {(field) => (
          <>
            <button onClick={() => field.handleChange('draft')}>
              Reset field
            </button>
            <output aria-label="Errors">
              {field.errors.map((e) => e.message).join()}
            </output>
          </>
        )}
      </form.Field>
      <form.Subscribe selector={(state) => state.errors}>
        {(errors) => (
          <output aria-label="Root">
            {errors.map((e) => e.message).join()}
          </output>
        )}
      </form.Subscribe>
      <form.FormGroup
        name="address"
        listeners={[
          {
            triggers: ['change', 'reset'],
            run: ({ event, value }) => report(event + ' ' + value.city),
          },
        ]}
        validators={[
          {
            triggers: ['change'],
            run: ({ value }) => report('group ' + value.city),
          },
        ]}
      >
        {(group) => (
          <>
            <group.Field
              name="city"
              listeners={[
                {
                  triggers: ['change'],
                  run: ({ value }) => {
                    if (value === 'draft') group.reset()
                  },
                },
                {
                  triggers: ['reset'],
                  run: ({ fieldApi }) => fieldApi.handleChange('fresh'),
                },
              ]}
            >
              {(field) => (
                <button onClick={() => field.handleChange('draft')}>
                  Reset group
                </button>
              )}
            </group.Field>
            <group.Field name="country">{() => null}</group.Field>
          </>
        )}
      </form.FormGroup>
      <form.Field
        name="summary"
        listeners={[
          {
            triggers: ['reset'],
            watchFields: ['address.country', 'address.city'],
            run: () => report('external'),
          },
        ]}
      >
        {() => null}
      </form.Field>
    </>
  )
}
