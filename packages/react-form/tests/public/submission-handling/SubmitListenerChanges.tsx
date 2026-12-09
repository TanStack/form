import React from 'react'
import { useForm } from '../../../src'
import type {
  EventMetadata,
  MetadataEventCallback,
} from './SubmitMetadataEvents'

export function SubmitListenerChanges({
  onEvent,
}: {
  onEvent: MetadataEventCallback
}) {
  const form = useForm({
    defaultValues: { title: '' },
    submitMeta: { intent: 'save' } as EventMetadata,
    validators: [
      {
        triggers: ['change', 'blur'],
        run: ({ event, submitMeta }) => {
          onEvent('form validator', event, submitMeta)
          return null
        },
      },
    ],
    listeners: [
      {
        triggers: ['change', 'blur', 'submit', 'mount', 'reset'],
        run: ({ event, submitMeta }) => {
          onEvent('form listener', event, submitMeta)
          return null
        },
      },
    ],
  })
  return (
    <>
      <form.Field
        name="title"
        validators={[
          {
            triggers: ['mount', 'change', 'blur'],
            run: ({ event, submitMeta }) => {
              onEvent('field validator', event, submitMeta)
              return null
            },
          },
        ]}
        listeners={[
          {
            triggers: ['change', 'blur', 'submit', 'mount', 'reset', 'unmount'],
            run: ({ event, submitMeta, fieldApi }) => {
              onEvent('field listener', event, submitMeta)
              if (event === 'submit') {
                fieldApi.handleChange('Changed during submit')
                fieldApi.handleBlur()
              }
            },
          },
        ]}
      >
        {(field) => (
          <label>
            Title
            <input
              value={field.value}
              onChange={(event) => field.handleChange(event.target.value)}
              onBlur={() => field.handleBlur()}
            />
          </label>
        )}
      </form.Field>
      <button onClick={() => form.handleSubmit({ intent: 'publish' })}>
        Submit
      </button>
      <button onClick={() => form.reset()}>Reset</button>
    </>
  )
}
