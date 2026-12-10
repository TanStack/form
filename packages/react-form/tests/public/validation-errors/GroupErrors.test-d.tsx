import React from 'react'
import { expectTypeOf } from 'vitest'
import { useForm } from '../../../src'

export function GroupValidatorErrors() {
  const form = useForm({
    defaultValues: { details: { name: '', aliases: [''] } },
    validators: [
      {
        run: () => ({
          form: { message: 'Form error', formOnly: true as const },
          fields: {
            'details.name': {
              message: 'Routed form error',
              fromForm: true as const,
            },
          },
        }),
      },
    ],
    onSubmit: () => {},
  })

  expectTypeOf(form.state.errors).toEqualTypeOf<
    Array<{ message: string; formOnly: true }>
  >()

  return (
    <form.FormGroup
      name="details"
      validators={[
        {
          run: ({ value }) => {
            expectTypeOf(value).toEqualTypeOf<{
              name: string
              aliases: Array<string>
            }>()
            return { message: 'Group error', groupOnly: true as const }
          },
        },
        {
          triggers: [],
          run: () => ({
            fields: {
              name: { message: 'Routed error', fromGroup: true as const },
            },
          }),
        },
      ]}
    >
      {(group) => {
        expectTypeOf(group.state.errors).toEqualTypeOf<
          Array<{ message: string; groupOnly: true }>
        >()

        return (
          <>
            <form.Subscribe
              selector={(state) => [state.values.details, state.errors]}
            >
              {(selected) => {
                expectTypeOf(selected).toEqualTypeOf<
                  readonly [
                    { name: string; aliases: Array<string> },
                    Array<{ message: string; formOnly: true }>,
                  ]
                >()
                return null
              }}
            </form.Subscribe>
            <group.Field
              name="name"
              validators={[
                {
                  run: ({ value }) => {
                    expectTypeOf(value).toEqualTypeOf<string>()
                    return {
                      message: 'Field error',
                      fromField: true as const,
                    }
                  },
                },
              ]}
              listeners={[
                {
                  triggers: ['change'],
                  run: ({ value, fieldApi, formApi }) => {
                    expectTypeOf(value).toEqualTypeOf<string>()
                    expectTypeOf(fieldApi.errors).toEqualTypeOf<
                      Array<
                        | { message: string; fromField: true }
                        | { message: string; fromGroup: true }
                        | { message: string; fromForm: true }
                      >
                    >()
                    expectTypeOf(formApi.state.errors).toEqualTypeOf<
                      Array<{ message: string; formOnly: true }>
                    >()
                  },
                },
              ]}
            >
              {(field) => {
                expectTypeOf(field.errors).toEqualTypeOf<
                  Array<
                    | { message: string; fromField: true }
                    | { message: string; fromGroup: true }
                    | { message: string; fromForm: true }
                  >
                >()
                return null
              }}
            </group.Field>
            <group.ArrayField
              name="aliases"
              listeners={[
                {
                  triggers: ['change'],
                  run: ({ value, fieldApi }) => {
                    expectTypeOf(value).toEqualTypeOf<Array<string>>()
                    expectTypeOf(fieldApi.errors).toEqualTypeOf<
                      Array<
                        | { message: string; fromGroup: true }
                        | { message: string; fromForm: true }
                      >
                    >()
                  },
                },
              ]}
            >
              {(field) => {
                expectTypeOf(field.value).toEqualTypeOf<Array<string>>()
                expectTypeOf(field.errors).toEqualTypeOf<
                  Array<
                    | { message: string; fromGroup: true }
                    | { message: string; fromForm: true }
                  >
                >()
                return null
              }}
            </group.ArrayField>
          </>
        )
      }}
    </form.FormGroup>
  )
}

export function GroupSubmitErrors() {
  const form = useForm({
    defaultValues: { details: { name: '' } },
    onSubmit: () => {},
  })

  return (
    <form.FormGroup
      name="details"
      onSubmit={async ({ value, createValidationError }) => {
        if (!value.name) {
          return createValidationError({
            message: 'Group submission error',
            groupOnly: true as const,
          })
        }
        return createValidationError({
          fields: {
            name: { message: 'Routed error', fromSubmit: true as const },
          },
        })
      }}
    >
      {(group) => {
        expectTypeOf(group.state.errors).toEqualTypeOf<
          Array<{ message: string; groupOnly: true }>
        >()

        return (
          <group.Field
            name="name"
            validators={[
              {
                triggers: [],
                run: () => ({
                  message: 'Field error',
                  fromField: true as const,
                }),
              },
            ]}
          >
            {(field) => {
              expectTypeOf(field.errors).toEqualTypeOf<
                Array<
                  | { message: string; fromField: true }
                  | { message: string; fromSubmit: true }
                >
              >()
              return null
            }}
          </group.Field>
        )
      }}
    </form.FormGroup>
  )
}
