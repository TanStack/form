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
    onSubmitMeta: { intent: 'save' } as EventMetadata,
    validators: [
      {
        triggers: ['change', 'blur'],
        run: ({ event, meta }) => {
          onEvent('form validator', event, meta)
          return null
        },
      },
    ],
    listeners: [
      {
        triggers: ['change', 'blur', 'submit', 'mount', 'reset'],
        run: ({ event, meta }) => {
          onEvent('form listener', event, meta)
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
            run: ({ event, meta }) => {
              onEvent('field validator', event, meta)
              return null
            },
          },
        ]}
        listeners={[
          {
            triggers: ['change', 'blur', 'submit', 'mount', 'reset', 'unmount'],
            run: ({ event, meta, fieldApi }) => {
              onEvent('field listener', event, meta)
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
