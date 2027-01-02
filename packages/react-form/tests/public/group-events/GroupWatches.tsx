import React from 'react'
import { useForm } from '../../../src'

export function GroupWatches({ report }: { report: (event: string) => void }) {
  const form = useForm({
    defaultValues: { country: 'CH', address: { city: 'Bern', lines: ['one'] } },
  })
  return (
    <>
      <form.FormGroup
        name="address"
        validators={[
          {
            triggers: [
              {
                trigger: 'change',
                when: ({ event, fieldApi }) =>
                  event === 'change' && Boolean(fieldApi),
              },
            ],
            watchFields: ['country', 'address.city'],
            run: ({ fieldApi, groupApi }) => {
              report('validate ' + fieldApi?.name)
              return groupApi.form.getFieldValue('country') === 'CH'
                ? undefined
                : 'Check address'
            },
          },
        ]}
        listeners={[
          {
            triggers: ['change', 'reset', 'submit'],
            watchFields: ['country', 'address.city'],
            run: ({ event, fieldApi, groupApi }) =>
              report(
                [
                  event,
                  fieldApi?.name ?? 'group',
                  groupApi.getFieldValue('city'),
                ].join(' '),
              ),
          },
        ]}
      >
        {(group) => (
          <>
            <group.Field
              name="city"
              listeners={[
                {
                  triggers: ['reset'],
                  run: ({ value }) => report('city reset ' + value),
                },
              ]}
            >
              {(field) => (
                <input
                  aria-label="City"
                  value={field.value}
                  onChange={(event) => field.handleChange(event.target.value)}
                />
              )}
            </group.Field>
            <group.Subscribe selector={(state) => state.errors}>
              {(errors) => (
                <output aria-label="Address errors">
                  {errors.map((error) => error.message).join(', ')}
                </output>
              )}
            </group.Subscribe>
            <button onClick={() => group.reset()}>Reset address</button>
            <button onClick={() => group.handleSubmit()}>Submit address</button>
          </>
        )}
      </form.FormGroup>
      <form.Field name="country">
        {(field) => (
          <input
            aria-label="Country"
            value={field.value}
            onChange={(event) => field.handleChange(event.target.value)}
          />
        )}
      </form.Field>
      <button onClick={() => form.reset()}>Reset form</button>
      <button onClick={() => form.handleSubmit()}>Submit form</button>
    </>
  )
}
