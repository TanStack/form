import React from 'react'
import { useForm } from '../../../src'

export function ListenerWrites({
  report,
}: {
  report: (event: string) => void
}) {
  const form = useForm({
    defaultValues: { a: '', b: '', c: '' },
    validators: [
      {
        triggers: ['mount'],
        run: () => ({ fields: { a: 'A', b: 'B', c: 'C' } }),
      },
      {
        triggers: ['change'],
        run: ({ fieldApi, value }) =>
          report('validate ' + fieldApi?.name + ' ' + value.a + value.b),
      },
    ],
    listeners: [
      {
        triggers: ['change'],
        run: ({ fieldApi, formApi }) => {
          if (fieldApi?.name === 'a')
            formApi.setFieldValue('b', '2', {
              causeValidation: formApi.getFieldValue('a') !== 'silent',
            })
        },
      },
      { triggers: ['reset'], run: ({ value }) => report('reset ' + value.a) },
    ],
  })
  return (
    <>
      <form.Field
        name="a"
        listeners={[
          {
            triggers: ['reset'],
            run: ({ fieldApi, value }) => {
              report('restored ' + value + ' ' + fieldApi.meta.isDirty)
              fieldApi.handleChange('new')
            },
          },
        ]}
      >
        {(field) => (
          <>
            <button onClick={() => field.handleChange('1')}>Edit</button>
            <button onClick={() => field.handleChange('silent')}>Silent</button>
            <button onClick={() => form.reset()}>Reset</button>
            <output aria-label="A">
              {field.errors.map((e) => e.message).join() || 'ok'}
            </output>
          </>
        )}
      </form.Field>
      <form.Field name="b">
        {(field) => (
          <output aria-label="B">
            {field.errors.map((e) => e.message).join() || 'ok'}
          </output>
        )}
      </form.Field>
      <form.Field name="c">
        {(field) => (
          <output aria-label="C">
            {field.errors.map((e) => e.message).join() || 'ok'}
          </output>
        )}
      </form.Field>
      <form.Subscribe selector={(s) => s.values}>
        {(values) => <output aria-label="Values">{values.a + values.b}</output>}
      </form.Subscribe>
    </>
  )
}
