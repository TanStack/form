import React, { useState } from 'react'
import { createFormHook } from '../../../src'

const { useAppForm } = createFormHook({
  fieldComponents: {},
  formComponents: {},
  defaultOptions: {
    forms: { errorVisibility: () => true },
    fields: { errorVisibility: () => false },
  },
})

export function FieldVisibilityDefaults() {
  const [cleared, setCleared] = useState(false)
  const form = useAppForm({
    defaultValues: {
      inherited: '',
      overridden: '',
      undefinedVisibility: '',
      cleared: '',
    },
  })
  return (
    <>
      <form.Field
        name="inherited"
        validators={[{ triggers: ['mount'], run: () => 'Inherited error' }]}
      >
        {(field) => (
          <output aria-label="Inherited field errors">
            {field.errors.map((error) => error.message).join(', ') || 'None'}
          </output>
        )}
      </form.Field>
      <form.Field
        name="overridden"
        errorVisibility={() => true}
        validators={[{ triggers: ['mount'], run: () => 'Overridden error' }]}
      >
        {(field) => (
          <output aria-label="Overridden field errors">
            {field.errors.map((error) => error.message).join(', ') || 'None'}
          </output>
        )}
      </form.Field>
      <form.Field
        name="undefinedVisibility"
        errorVisibility={undefined}
        validators={[{ triggers: ['mount'], run: () => 'Hidden error' }]}
      >
        {(field) => (
          <output aria-label="Undefined field visibility errors">
            {field.errors.map((error) => error.message).join(', ') || 'None'}
          </output>
        )}
      </form.Field>
      <form.Field
        name="cleared"
        errorVisibility={cleared ? undefined : () => true}
        validators={[
          { triggers: ['mount', 'change'], run: () => 'Cleared error' },
        ]}
      >
        {(field) => (
          <>
            <label>
              Cleared field
              <input
                value={field.value}
                onChange={(event) => field.handleChange(event.target.value)}
              />
            </label>
            <output aria-label="Cleared field errors">
              {field.errors.map((error) => error.message).join(', ') || 'None'}
            </output>
          </>
        )}
      </form.Field>
      <button onClick={() => setCleared((value) => !value)}>
        Toggle field override
      </button>
    </>
  )
}
