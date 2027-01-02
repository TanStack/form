import React from 'react'
import { createFormHook } from '../../../src'

export function createResetRows(report: (event: string) => void) {
  const { useAppForm } = createFormHook({
    fieldComponents: {},
    formComponents: {},
    defaultOptions: {
      fields: {
        listeners: {
          behaviour: 'defaultFirst',
          value: [
            {
              triggers: ['reset'],
              run: ({ fieldApi }) => report('default ' + fieldApi.name),
            },
          ],
        },
      },
    },
  })
  return function ResetRows() {
    const form = useAppForm({
      defaultValues: { rows: ['one', 'two'], source: '' },
    })
    return (
      <>
        <form.ArrayField name="rows">
          {(array) =>
            array.value.map((row, index) => (
              <form.Field
                key={row}
                name={`rows[${index}]`}
                listeners={[
                  {
                    triggers: ['reset'],
                    triggerDebounceMs: 100,
                    run: ({ value }) => report('reset ' + value),
                  },
                  {
                    triggers: ['change'],
                    watchFields: ['source'],
                    run: ({ value }) => report('change ' + value),
                  },
                ]}
              >
                {(field) => <output>{field.value}</output>}
              </form.Field>
            ))
          }
        </form.ArrayField>
        <button onClick={() => form.reset({ rows: ['restored'], source: '' })}>
          Shorten
        </button>
        <button onClick={() => form.setFieldValue('source', 'changed')}>
          Change
        </button>
      </>
    )
  }
}
