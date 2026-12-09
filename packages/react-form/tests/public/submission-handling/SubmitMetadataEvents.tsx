import React from 'react'
import { useForm } from '../../../src'

export type EventMetadata = { intent: 'save' | 'publish' }
export type MetadataEventCallback = (
  source: string,
  event: string,
  submitMeta: EventMetadata | undefined,
) => void

export function SubmitMetadataEvents({
  onEvent,
}: {
  onEvent: MetadataEventCallback
}) {
  const form = useForm({
    defaultValues: { details: { relative: '', full: '' }, outside: '' },
    submitMeta: { intent: 'save' } as EventMetadata,
    validators: [
      {
        run: ({ event, submitMeta }) => {
          onEvent('form validator', event, submitMeta)
          return null
        },
      },
      {
        skipOnSubmit: ({ submitMeta }) => submitMeta?.intent === 'save',
        run: ({ event, submitMeta }) => {
          onEvent('publish form validator', event, submitMeta)
          return null
        },
      },
    ],
    listeners: [
      {
        triggers: ['submit'],
        run: ({ event, submitMeta }) => {
          onEvent('form listener', event, submitMeta)
          return null
        },
      },
    ],
  })

  return (
    <>
      <form.FormGroup
        name="details"
        validators={[
          {
            run: ({ event, submitMeta }) => {
              onEvent('group validator', event, submitMeta)
              return null
            },
          },
          {
            skipOnSubmit: ({ submitMeta }) => submitMeta?.intent === 'save',
            run: ({ event, submitMeta }) => {
              onEvent('publish group validator', event, submitMeta)
              return null
            },
          },
        ]}
      >
        {(group) => (
          <>
            <group.Field
              name="relative"
              validators={[
                {
                  run: ({ event, submitMeta }) => {
                    onEvent('relative validator', event, submitMeta)
                    return null
                  },
                },
              ]}
              listeners={[
                {
                  triggers: ['submit'],
                  run: ({ event, submitMeta }) => {
                    onEvent('relative listener', event, submitMeta)
                    return null
                  },
                },
                {
                  triggers: [
                    {
                      trigger: 'submit',
                      when: ({ submitMeta }) =>
                        submitMeta?.intent === 'publish',
                    },
                  ],
                  triggerDebounceMs: 60_000,
                  run: ({ event, submitMeta }) => {
                    onEvent('publish listener', event, submitMeta)
                    return null
                  },
                },
              ]}
            >
              {() => null}
            </group.Field>
            <form.Field
              name="details.full"
              validators={[
                {
                  run: ({ event, submitMeta }) => {
                    onEvent('full validator', event, submitMeta)
                    return null
                  },
                },
              ]}
              listeners={[
                {
                  triggers: ['submit'],
                  run: ({ event, submitMeta }) => {
                    onEvent('full listener', event, submitMeta)
                    return null
                  },
                },
              ]}
            >
              {() => null}
            </form.Field>
            <button onClick={() => group.handleSubmit()}>
              Submit group default
            </button>
            <button onClick={() => group.handleSubmit({ intent: 'publish' })}>
              Submit group override
            </button>
          </>
        )}
      </form.FormGroup>
      <form.Field
        name="outside"
        listeners={[
          {
            watchFields: ['details.relative'],
            triggers: ['submit'],
            run: ({ event, submitMeta }) => {
              onEvent('watching listener', event, submitMeta)
              return null
            },
          },
        ]}
      >
        {() => null}
      </form.Field>
      <button onClick={() => form.handleSubmit()}>Submit form default</button>
      <button onClick={() => form.handleSubmit({ intent: 'publish' })}>
        Submit form override
      </button>
    </>
  )
}
