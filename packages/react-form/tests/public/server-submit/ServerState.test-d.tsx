import React from 'react'
import { expectTypeOf } from 'vitest'
import { createServerSubmit, formOptions, useForm } from '../../../src'

const options = formOptions({
  defaultValues: { name: '' },
  validators: [
    {
      triggers: ['server'],
      run: ({ value, createOutput }) =>
        value.name
          ? createOutput(value.name.length)
          : { message: 'Required', required: true },
    },
  ],
})

const save = createServerSubmit(options, {
  onSubmit: ({ createValidationError, validatorOutputs }) => {
    expectTypeOf(validatorOutputs).toEqualTypeOf<[number | undefined]>()
    return createValidationError({
      form: { message: 'Invalid', code: 42 },
      fields: { name: { message: 'Taken', taken: true } },
    })
  },
})

type RequiredIssue = { message: string; required: boolean }
type SubmitIssue = { message: string; code: number }

export function ServerStateTypes({
  serverState,
}: {
  serverState?: Awaited<ReturnType<typeof save>>
}) {
  const action = useForm({ ...options, serverState })
  const hydrated = useForm({
    ...options,
    onSubmit: ({ value, validatorOutputs }) => {
      expectTypeOf(validatorOutputs).toEqualTypeOf<[number | undefined]>()
      return save({ value })
    },
  })
  const both = useForm({
    ...options,
    serverState,
    onSubmit: ({ value }) => save({ value }),
  })
  const neither = useForm({ ...options })
  expectTypeOf(neither.state.errors).toEqualTypeOf<RequiredIssue[]>()
  expectTypeOf(action.state.errors).toEqualTypeOf<
    Array<RequiredIssue | SubmitIssue>
  >()
  expectTypeOf(hydrated.state.errors).toEqualTypeOf<
    Array<RequiredIssue | SubmitIssue>
  >()
  expectTypeOf(both.state.errors).toEqualTypeOf<
    Array<RequiredIssue | SubmitIssue>
  >()
  return (
    <action.Field name="name">
      {(field) => {
        expectTypeOf(field.errors).toEqualTypeOf<
          Array<{ message: string; taken: boolean }>
        >()
        return null
      }}
    </action.Field>
  )
}
