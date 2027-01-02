import React from 'react'
import { useForm } from '../../../src'

export function RowEvents({ report }: { report: (event: string) => void }) {
  const form = useForm({
    defaultValues: { rows: [{ x: 'one' }, { x: 'two' }], other: '' },
  })
  return (
    <>
      <form.Field
        name="rows[0].x"
        listeners={[
          {
            triggers: ['change'],
            run: ({ value, formApi }) => {
              report('change')
              if (value === 'swap') formApi.swapFieldValues('rows', 0, 1)
              if (value === 'remove') formApi.removeFieldValue('rows', 0)
            },
          },
        ]}
        validators={[
          {
            triggers: ['change'],
            run: ({ value, fieldApi }) => {
              report(fieldApi.name + ' ' + value)
              return null
            },
          },
        ]}
      >
        {(field) => (
          <>
            <button onClick={() => field.handleChange('swap')}>Swap</button>
            <button onClick={() => field.handleChange('remove')}>Remove</button>
          </>
        )}
      </form.Field>
      <form.FormGroup
        name="other"
        listeners={[
          {
            triggers: ['change'],
            watchFields: ['rows[0].x'],
            run: ({ fieldApi }) => report('first ' + fieldApi?.name),
          },
          {
            triggers: ['change'],
            watchFields: ['rows[1].x'],
            run: () => report('second'),
          },
        ]}
        validators={[
          {
            triggers: ['change'],
            watchFields: ['rows', 'rows[0].x'],
            run: ({ fieldApi }) => report('validate ' + fieldApi?.name),
          },
        ]}
      >
        {() => null}
      </form.FormGroup>
      <button onClick={() => form.replaceFieldValue('rows', 0, { x: 'new' })}>
        Replace
      </button>
    </>
  )
}
