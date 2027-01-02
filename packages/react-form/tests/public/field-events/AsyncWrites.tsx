import React, { useEffect } from 'react'
import { useForm } from '../../../src'

export function AsyncWrites({ report }: { report: (event: string) => void }) {
  const form = useForm({
    defaultValues: { a: '', b: '' },
    validators: [
      {
        triggers: ['change'],
        run: ({ fieldApi, value }) =>
          report('validate ' + fieldApi?.name + ' ' + value.a + value.b),
      },
    ],
  })
  useEffect(() => {
    const subscription = form.store.subscribe(() => {
      const { a, b } = form.state.values
      report('state ' + a + b)
    })
    return () => subscription.unsubscribe()
  }, [form, report])
  return (
    <form.Field
      name="a"
      listeners={[
        {
          triggers: ['change'],
          run: async ({ formApi }) => {
            formApi.setFieldValue('b', '2')
            await Promise.resolve()
            formApi.setFieldValue('b', '3')
          },
        },
      ]}
    >
      {(field) => <button onClick={() => field.handleChange('1')}>Edit</button>}
    </form.Field>
  )
}
