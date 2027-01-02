import React from 'react'
import { useForm } from '../../../src'

export function NullableArray() {
  const defaultValues: { items?: readonly string[] | null | string | number } =
    {}
  const form = useForm({ defaultValues })

  return (
    <form.ArrayField name="items">
      {(field) => (
        <>
          <output>
            {Array.isArray(field.value)
              ? JSON.stringify(field.value)
              : String(field.value)}
          </output>
          <button onClick={() => field.handleChange([])}>Initialize</button>
          <button onClick={() => field.handleChange(0)}>Zero</button>
          <button onClick={() => field.pushValue('a')}>Add</button>
          <button onClick={() => field.handleChange('x')}>Text</button>
          <button onClick={() => field.handleChange(null)}>Clear</button>
        </>
      )}
    </form.ArrayField>
  )
}
