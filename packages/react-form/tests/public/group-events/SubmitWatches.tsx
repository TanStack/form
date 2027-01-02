import React from 'react'
import { useForm } from '../../../src'

export function SubmitWatches({ report }: { report: (event: string) => void }) {
  const form = useForm({
    defaultValues: {
      billing: { country: '', city: '' },
      shipping: {},
      summary: '',
      other: '',
    },
    listeners: [{ triggers: ['submit'], run: () => report('form') }],
  })
  return (
    <>
      <form.FormGroup name="billing">
        {(group) => (
          <button onClick={() => group.handleSubmit()}>Submit billing</button>
        )}
      </form.FormGroup>
      <form.Field
        name="summary"
        listeners={[
          {
            triggers: ['submit'],
            watchFields: ['billing.country', 'billing.city'],
            run: () => report('summary'),
          },
        ]}
        validators={[
          {
            watchFields: ['billing.country'],
            run: () => {
              report('outside validation')
              return null
            },
          },
        ]}
      >
        {() => null}
      </form.Field>
      <form.Field
        name="other"
        listeners={[
          {
            triggers: ['submit'],
            watchFields: ['summary'],
            run: () => report('other'),
          },
        ]}
      >
        {() => null}
      </form.Field>
      <form.FormGroup
        name="shipping"
        listeners={[
          {
            triggers: ['submit'],
            watchFields: ['billing.country'],
            run: ({ fieldApi }) => report('shipping ' + fieldApi?.name),
          },
        ]}
      >
        {() => null}
      </form.FormGroup>
      <button onClick={() => form.handleSubmit()}>Submit form</button>
    </>
  )
}
