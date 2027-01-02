import React from 'react'
import { useForm } from '../../../src'

export function WatchOrigins({ report }: { report: (event: string) => void }) {
  const form = useForm({
    defaultValues: {
      country: '',
      shipping: { city: '' },
      billing: { city: '' },
      summary: '',
    },
  })
  return (
    <>
      <form.Field
        name="summary"
        listeners={[
          {
            triggers: ['change', 'blur'],
            watchFields: ['billing'],
            run: ({ event }) => report('parent ' + event),
          },
          {
            triggers: ['change', 'blur'],
            watchFields: ['billing.city'],
            run: ({ event }) => report('city ' + event),
          },
          {
            triggers: ['change', 'blur'],
            watchFields: ['billing.city', 'billing'],
            run: ({ fieldApi }) => report(fieldApi.name),
          },
        ]}
        validators={[
          {
            triggers: ['change', 'blur'],
            watchFields: ['billing'],
            run: () => {
              report('validate parent')
              return null
            },
          },
          {
            triggers: ['change', 'blur'],
            watchFields: ['billing.city', 'billing'],
            run: () => {
              report('validate both')
              return null
            },
          },
        ]}
      >
        {() => null}
      </form.Field>
      <form.FormGroup
        name="shipping"
        listeners={[
          {
            triggers: ['change', 'blur'],
            watchFields: ['country', 'billing'],
            run: ({ fieldApi }) => report('both ' + fieldApi?.name),
          },
          {
            triggers: ['change', 'blur'],
            watchFields: ['billing'],
            run: ({ fieldApi }) => report('billing ' + fieldApi?.name),
          },
        ]}
        validators={[
          {
            triggers: [
              {
                trigger: 'change',
                when: ({ fieldApi }) => fieldApi?.name === 'country',
              },
            ],
            watchFields: ['country', 'billing'],
            triggerDebounceMs: ({ fieldApi }) => {
              report('delay ' + fieldApi?.name)
              return 5
            },
            run: ({ fieldApi, value }) =>
              report('delayed ' + fieldApi?.name + ' ' + value.city),
          },
          {
            triggers: ['change', 'blur'],
            watchFields: ['billing'],
            run: ({ fieldApi }) => report('validate ' + fieldApi?.name),
          },
        ]}
      >
        {() => null}
      </form.FormGroup>
      <form.Field
        name="country"
        listeners={[
          {
            triggers: ['change'],
            run: ({ formApi }) => {
              formApi.setFieldValue('shipping.city', 'Bern')
              formApi.setFieldValue('billing.city', 'Basel')
            },
          },
        ]}
      >
        {(field) => (
          <button onClick={() => field.handleChange('CH')}>Country</button>
        )}
      </form.Field>
      <form.Field name="billing.city">
        {(field) => <button onClick={field.handleBlur}>Blur</button>}
      </form.Field>
    </>
  )
}
