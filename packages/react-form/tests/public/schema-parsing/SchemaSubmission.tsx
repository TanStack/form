import React from 'react'
import { useForm } from '../../../src'
import type { StandardSchemaV1 } from '../../../src'

type Values = { name: string }

export interface SchemaSubmissionProps {
  schema: StandardSchemaV1<Values, unknown>
  async?: boolean
  report?: boolean
  editErrors?: boolean
  beforeParse?: Promise<void>
  onStart?: () => void
  onHelperReturn?: (result: unknown) => void
  onParsed?: (result: unknown) => void
  onInvalid?: (reason: string, error: unknown) => void
}

export function FormSchemaSubmission(props: SchemaSubmissionProps) {
  const form = useForm({
    defaultValues: { name: ' Alice ' },
    onSubmit: async ({ parseWithSchema, parseWithSchemaAsync }) => {
      props.onStart?.()
      if (props.beforeParse) await props.beforeParse
      const pending = props.async
        ? parseWithSchemaAsync(props.schema)
        : parseWithSchema(props.schema)
      props.onHelperReturn?.(pending)
      const result = await pending
      props.onParsed?.(result)
      if (result.errors && props.report !== false) {
        if (props.editErrors) {
          result.errors.addFormError('Check details')
          result.errors.addFieldError('name', 'Added error')
        }
        return result.errors
      }
      return undefined
    },
    onSubmitInvalid: ({ reason, error, preventThrow }) => {
      props.onInvalid?.(reason, error)
      preventThrow()
    },
  })

  return (
    <>
      <button onClick={() => form.handleSubmit()}>Submit</button>
      <form.Subscribe
        selector={(state) => [state.errors, state.isSubmitSuccessful]}
      >
        {([errors, successful]) => (
          <>
            <output aria-label="Owner errors">{JSON.stringify(errors)}</output>
            <output aria-label="Successful">{String(successful)}</output>
          </>
        )}
      </form.Subscribe>
      <form.Field name="name">
        {(field) => (
          <>
            <input
              aria-label="Name"
              value={field.value}
              onChange={(event) => field.handleChange(event.target.value)}
            />
            <output aria-label="Name errors">
              {JSON.stringify(field.errors)}
            </output>
          </>
        )}
      </form.Field>
    </>
  )
}

export function GroupSchemaSubmission(props: SchemaSubmissionProps) {
  const form = useForm({ defaultValues: { details: { name: ' Alice ' } } })
  return (
    <form.FormGroup
      name="details"
      onSubmit={async ({ parseWithSchema, parseWithSchemaAsync }) => {
        props.onStart?.()
        if (props.beforeParse) await props.beforeParse
        const pending = props.async
          ? parseWithSchemaAsync(props.schema)
          : parseWithSchema(props.schema)
        props.onHelperReturn?.(pending)
        const result = await pending
        props.onParsed?.(result)
        if (result.errors && props.report !== false) {
          if (props.editErrors) {
            result.errors.addFormError('Check details')
            result.errors.addFieldError('name', 'Added error')
          }
          return result.errors
        }
        return undefined
      }}
      onSubmitInvalid={({ reason, error, preventThrow }) => {
        props.onInvalid?.(reason, error)
        preventThrow()
      }}
    >
      {(group) => (
        <>
          <button onClick={() => group.handleSubmit()}>Submit</button>
          <group.Subscribe
            selector={(state) => [state.errors, state.isSubmitSuccessful]}
          >
            {([errors, successful]) => (
              <>
                <output aria-label="Owner errors">
                  {JSON.stringify(errors)}
                </output>
                <output aria-label="Successful">{String(successful)}</output>
              </>
            )}
          </group.Subscribe>
          <form.Field name="details.name">
            {(field) => (
              <>
                <input
                  aria-label="Name"
                  value={field.value}
                  onChange={(event) => field.handleChange(event.target.value)}
                />
                <output aria-label="Name errors">
                  {JSON.stringify(field.errors)}
                </output>
              </>
            )}
          </form.Field>
        </>
      )}
    </form.FormGroup>
  )
}
