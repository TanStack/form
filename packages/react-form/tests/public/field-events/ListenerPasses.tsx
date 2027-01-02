import React from 'react'
import { useForm } from '../../../src'

export function ListenerPasses({
  report,
}: {
  report: (event: string) => void
}) {
  const form = useForm({
    defaultValues: { a: 0 },
    validators: [
      {
        triggers: ['change'],
        run: ({ value }) => report('validate ' + value.a),
      },
    ],
  })
  return (
    <>
      <form.Field
        name="a"
        listeners={[
          {
            triggers: ['change'],
            run: ({ fieldApi, value }) => {
              report('change ' + value)
              fieldApi.handleChange(value + 1)
              fieldApi.handleBlur()
            },
          },
          {
            triggers: ['change'],
            run: ({ value }) => report('after ' + value),
          },
          { triggers: ['blur'], run: () => report('blur') },
        ]}
      >
        {(field) => <button onClick={() => field.handleChange(1)}>Edit</button>}
      </form.Field>
    </>
  )
}
