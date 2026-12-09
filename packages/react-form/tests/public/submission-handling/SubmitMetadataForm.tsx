import React, { useState } from 'react'
import { useForm } from '../../../src'
import type { Awaitable, SubmitInvalidContext } from '../../../src'

export type SubmitMetadata = { intent: 'save' | 'publish' } | null | false | 0
export type SubmitOwner = 'form' | 'group' | 'other group'

export function SubmitMetadataForm({
  initialMeta,
  submit,
  onInvalid = () => {},
  validate = () => null,
  onValidated,
  validateField = () => null,
  onFieldValidated,
}: {
  initialMeta?: SubmitMetadata
  submit: (
    owner: SubmitOwner,
    meta: SubmitMetadata | undefined,
  ) => Awaitable<string | null>
  onInvalid?: (
    owner: SubmitOwner,
    context: SubmitInvalidContext<SubmitMetadata>,
  ) => Awaitable<void>
  validate?: () => Awaitable<string | null>
  onValidated?: (owner: SubmitOwner, meta: SubmitMetadata | undefined) => void
  validateField?: () => Awaitable<string | null>
  onFieldValidated?: (meta: SubmitMetadata | undefined) => void
}) {
  const [defaultMeta, setDefaultMeta] = useState(initialMeta)
  const [result, setResult] = useState('Pending')
  const form = useForm({
    defaultValues: { details: { name: 'Name' }, other: { name: 'Other' } },
    ...(defaultMeta === undefined ? {} : { submitMeta: defaultMeta }),
    validators: [
      { triggers: [], run: () => validate() },
      {
        bailIfInvalid: true,
        run: ({ submitMeta }) => {
          onValidated?.('form', submitMeta)
          return null
        },
      },
    ],
    onSubmit: async ({ submitMeta, createValidationError }) => {
      const error = await submit('form', submitMeta)
      return error ? createValidationError(error) : undefined
    },
    onSubmitInvalid: (context) => onInvalid('form', context),
  })

  async function showResult(pending: Promise<unknown>) {
    try {
      setResult(JSON.stringify(await pending))
    } catch (error) {
      setResult(error instanceof Error ? error.message : String(error))
    }
  }

  return (
    <>
      <button onClick={() => setDefaultMeta({ intent: 'publish' })}>
        Change default
      </button>
      <button onClick={() => void showResult(form.handleSubmit())}>
        Submit form default
      </button>
      <button onClick={() => void showResult(form.handleSubmit(undefined))}>
        Submit form undefined
      </button>
      <button
        onClick={() =>
          void showResult(form.handleSubmit({ intent: 'publish' }))
        }
      >
        Submit form override
      </button>
      <button onClick={() => void showResult(form.handleSubmit(null))}>
        Submit form null
      </button>
      <button onClick={() => void showResult(form.handleSubmit(false))}>
        Submit form false
      </button>
      <button onClick={() => void showResult(form.handleSubmit(0))}>
        Submit form zero
      </button>
      <form.FormGroup
        name="details"
        validators={[
          { triggers: [], run: () => validate() },
          {
            bailIfInvalid: true,
            run: ({ submitMeta }) => {
              onValidated?.('group', submitMeta)
              return null
            },
          },
        ]}
        onSubmit={async ({ submitMeta, createValidationError }) => {
          const error = await submit('group', submitMeta)
          return error ? createValidationError(error) : undefined
        }}
        onSubmitInvalid={(context) => onInvalid('group', context)}
      >
        {(group) => (
          <>
            <form.Field
              name="details.name"
              validators={[
                { run: () => validateField() },
                {
                  bailIfInvalid: true,
                  run: ({ submitMeta }) => {
                    onFieldValidated?.(submitMeta)
                    return null
                  },
                },
              ]}
            >
              {() => null}
            </form.Field>
            <button onClick={() => void showResult(group.handleSubmit())}>
              Submit group default
            </button>
            <button
              onClick={() => void showResult(group.handleSubmit(undefined))}
            >
              Submit group undefined
            </button>
            <button
              onClick={() =>
                void showResult(group.handleSubmit({ intent: 'publish' }))
              }
            >
              Submit group override
            </button>
            <button onClick={() => void showResult(group.handleSubmit(null))}>
              Submit group null
            </button>
            <button onClick={() => void showResult(group.handleSubmit(false))}>
              Submit group false
            </button>
            <button onClick={() => void showResult(group.handleSubmit(0))}>
              Submit group zero
            </button>
            <group.Subscribe selector={(state) => state.isSubmitting}>
              {(pending) => (
                <output aria-label="Group pending">{String(pending)}</output>
              )}
            </group.Subscribe>
          </>
        )}
      </form.FormGroup>
      <form.FormGroup
        name="other"
        validators={[
          {
            run: ({ submitMeta }) => {
              onValidated?.('other group', submitMeta)
              return null
            },
          },
        ]}
        onSubmit={async ({ submitMeta, createValidationError }) => {
          const error = await submit('other group', submitMeta)
          return error ? createValidationError(error) : undefined
        }}
        onSubmitInvalid={(context) => onInvalid('other group', context)}
      >
        {(group) => (
          <>
            <group.Field name="name">{() => null}</group.Field>
            <button onClick={() => void showResult(group.handleSubmit(null))}>
              Submit other group
            </button>
          </>
        )}
      </form.FormGroup>
      <output aria-label="Submission result">{result}</output>
    </>
  )
}
