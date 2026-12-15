import React from 'react'
import { useForm } from '../../../src'
import type { FormResetOptions } from '../../../src'

export function ResetAfterSave({
  options,
  finish,
}: {
  options: FormResetOptions
  finish: (signal: AbortSignal) => Promise<void>
}) {
  const form = useForm({
    defaultValues: { name: 'Original' },
    onSubmit: async ({ formApi, value, signal }) => {
      formApi.reset({ name: value.name.trim() }, options)
      await finish(signal)
    },
  })
  return (
    <>
      <form.Field name="name">
        {(field) => (
          <>
            <label>
              Name
              <input
                value={field.value}
                onChange={(e) => field.handleChange(e.target.value)}
              />
            </label>
            <output aria-label="Field state">
              {field.meta.isTouched ? 'Touched' : 'Untouched'}{' '}
              {field.meta.isDirty ? 'dirty' : 'pristine'}
            </output>
          </>
        )}
      </form.Field>
      <form.Subscribe
        selector={(state) =>
          [
            state.isSubmitting ? 'Pending' : 'Idle',
            state.isSubmitted
              ? state.isSubmitSuccessful
                ? 'saved'
                : 'failed'
              : 'no outcome',
            state.submissionAttempts,
          ].join(' ')
        }
      >
        {(status) => <output aria-label="Save status">{status}</output>}
      </form.Subscribe>
      <button onClick={() => form.handleSubmit()}>Save</button>
      <button onClick={() => form.reset()}>Reset</button>
    </>
  )
}
