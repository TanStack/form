import React from 'react'
import { useForm } from '../../../src'

export type EventMetadata = { intent: 'save' | 'publish' }
export type MetadataEventCallback = (
  source: string,
  event: string,
  meta: EventMetadata | undefined,
) => void

export function SubmitMetadataEvents({
  onEvent,
}: {
  onEvent: MetadataEventCallback
}) {
  const form = useForm({
    defaultValues: { details: { relative: '', full: '' }, outside: '' },
    onSubmitMeta: { intent: 'save' } as EventMetadata,
    validators: [
      {
        run: ({ event, meta }) => {
          onEvent('form validator', event, meta)
          return null
        },
      },
      {
        skipOnSubmit: ({ meta }) => meta?.intent === 'save',
        run: ({ event, meta }) => {
          onEvent('publish form validator', event, meta)
          return null
        },
      },
    ],
    listeners: [
      {
        triggers: ['submit'],
        run: ({ event, meta }) => {
          onEvent('form listener', event, meta)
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
            run: ({ event, meta }) => {
              onEvent('group validator', event, meta)
              return null
            },
          },
          {
            skipOnSubmit: ({ meta }) => meta?.intent === 'save',
            run: ({ event, meta }) => {
              onEvent('publish group validator', event, meta)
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
                  run: ({ event, meta }) => {
                    onEvent('relative validator', event, meta)
                    return null
                  },
                },
              ]}
              listeners={[
                {
                  triggers: ['submit'],
                  run: ({ event, meta }) => {
                    onEvent('relative listener', event, meta)
                    return null
                  },
                },
                {
                  triggers: [
                    {
                      trigger: 'submit',
                      when: ({ meta }) => meta?.intent === 'publish',
                    },
                  ],
                  triggerDebounceMs: 60_000,
                  run: ({ event, meta }) => {
                    onEvent('publish listener', event, meta)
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
                  run: ({ event, meta }) => {
                    onEvent('full validator', event, meta)
                    return null
                  },
                },
              ]}
              listeners={[
                {
                  triggers: ['submit'],
                  run: ({ event, meta }) => {
                    onEvent('full listener', event, meta)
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
            run: ({ event, meta }) => {
              onEvent('watching listener', event, meta)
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
