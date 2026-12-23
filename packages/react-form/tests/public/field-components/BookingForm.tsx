import React from 'react'
import { createFormHook } from '../../../src'
import type { ReactFormField } from '../../../src'

function DatePicker({ field }: { field: ReactFormField<string> }) {
  return (
    <input
      type="date"
      aria-label="Start date"
      value={field.value}
      onChange={(event) => field.handleChange(event.target.value)}
    />
  )
}

const { useAppForm, appFormOptions } = createFormHook({})
const bookingOptions = appFormOptions({
  defaultValues: { startDate: '' },
  fieldComponents: { DatePicker },
  validators: [
    {
      triggers: ['mount'],
      run: () => ({ fields: { startDate: 'Choose a date' } }),
    },
  ],
})

export function BookingForm() {
  const form = useAppForm(bookingOptions)
  return (
    <>
      <form.Field name="startDate">
        {(field) => (
          <>
            <field.DatePicker field={field} />
            <span>{field.errors.map((error) => error.message).join(', ')}</span>
          </>
        )}
      </form.Field>
      <button onClick={() => form.reset()}>Reset</button>
    </>
  )
}
