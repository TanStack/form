import React from 'react'
import { useForm } from '../../../src'

export function PendingFieldValidation({
  validate,
}: {
  validate: () => Promise<null>
}) {
  const form = useForm({
    defaultValues: { shipping: { address: '' }, billing: { address: '' } },
  })

  return (
    <>
      <form.FormGroup name="shipping">
        {(group) => (
          <>
            <group.Field
              name="address"
              validators={[{ triggers: ['change'], run: validate }]}
            >
              {(field) => (
                <input
                  aria-label="Shipping address"
                  value={field.value}
                  onChange={(event) => field.handleChange(event.target.value)}
                />
              )}
            </group.Field>
            <group.Subscribe selector={(state) => state.canSubmit}>
              {(canSubmit) => (
                <button disabled={!canSubmit}>Save shipping</button>
              )}
            </group.Subscribe>
          </>
        )}
      </form.FormGroup>
      <form.FormGroup name="billing">
        {(group) => (
          <group.Subscribe selector={(state) => state.canSubmit}>
            {(canSubmit) => <button disabled={!canSubmit}>Save billing</button>}
          </group.Subscribe>
        )}
      </form.FormGroup>
      <form.Subscribe selector={(state) => state.canSubmit}>
        {(canSubmit) => <button disabled={!canSubmit}>Save all</button>}
      </form.Subscribe>
    </>
  )
}
