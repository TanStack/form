import React from 'react'
import { useForm } from '../../../src'

export function ArrayReplacement() {
  const form = useForm({
    defaultValues: { items: [{ label: 'A' }] },
  })

  return (
    <>
      <button onClick={() => form.setFieldValue('items', [{ label: 'B' }])}>
        Replace array
      </button>
      <button onClick={() => form.reset(undefined, { keepErrors: true })}>
        Reset keeping errors
      </button>
      <button onClick={() => form.resetField('items', { keepErrors: true })}>
        Reset items keeping errors
      </button>
      <form.ArrayField name="items">
        {(field) => (
          <output aria-label="First item">{field.value[0]!.label}</output>
        )}
      </form.ArrayField>
    </>
  )
}
