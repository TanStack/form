import React from 'react'
import { expectTypeOf } from 'vitest'
import { z } from 'zod'
import { useForm } from '../../../src'
import type {
  CreatedSubmitErrorMap,
  ParseResult,
  ParseWithSchema,
  ParseWithSchemaAsync,
  StandardSchemaV1Issue,
  ValidationErrorMapHelper,
} from '../../../src'

type GroupValue = { age: number | null }
const schema = z.object({ age: z.number() }).transform(({ age }) => String(age))

export function SchemaParsingTypes() {
  const form = useForm({
    defaultValues: { details: { age: null as number | null } },
    validators: [
      {
        run: ({ parseWithSchema }) => {
          const result = parseWithSchema(z.object({ details: schema }))
          if (result.errors) return result.errors
          expectTypeOf(result.value).toEqualTypeOf<{ details: string }>()
          return undefined
        },
      },
    ],
    onSubmit: ({ parseWithSchema }) => {
      const result = parseWithSchema(z.object({ details: schema }))
      if (result.errors) return result.errors
      expectTypeOf(result.value).toEqualTypeOf<{ details: string }>()
      return undefined
    },
  })

  return (
    <form.FormGroup
      name="details"
      validators={[
        {
          fieldErrorTarget: 'self',
          run: ({ parseWithSchema, parseWithSchemaAsync, createOutput }) => {
            expectTypeOf(parseWithSchema).toEqualTypeOf<
              ParseWithSchema<GroupValue, ValidationErrorMapHelper<GroupValue>>
            >()
            expectTypeOf(parseWithSchemaAsync).toEqualTypeOf<
              ParseWithSchemaAsync<
                GroupValue,
                ValidationErrorMapHelper<GroupValue>
              >
            >()
            // @ts-expect-error Group schema input cannot widen the group's value type.
            parseWithSchema(z.object({ age: z.string() }))
            // @ts-expect-error Group overrides use the group value, not the whole form value.
            parseWithSchemaAsync(schema, { details: { age: 1 } })
            const result = parseWithSchema(schema)
            if (!result.success) {
              result.errors.addFieldError('age', 'Required')
              // @ts-expect-error Error paths are relative to the group.
              result.errors.addFieldError('details.age', 'Required')
              return result.errors
            }
            expectTypeOf(result.value).toEqualTypeOf<string>()
            return createOutput(result.value)
          },
        },
        {
          run: async ({ parseWithSchemaAsync }) => {
            const result = await parseWithSchemaAsync(schema)
            if (result.errors) return result.errors
            return undefined
          },
        },
      ]}
      onSubmit={async ({
        parseWithSchema,
        parseWithSchemaAsync,
        validatorOutputs,
      }) => {
        expectTypeOf(validatorOutputs.length).toEqualTypeOf<2>()
        expectTypeOf(validatorOutputs[0]).toEqualTypeOf<string | undefined>()
        expectTypeOf(validatorOutputs[1]).toEqualTypeOf<undefined>()
        expectTypeOf(parseWithSchema).toEqualTypeOf<
          ParseWithSchema<GroupValue, CreatedSubmitErrorMap<GroupValue>>
        >()
        expectTypeOf(parseWithSchemaAsync).toEqualTypeOf<
          ParseWithSchemaAsync<GroupValue, CreatedSubmitErrorMap<GroupValue>>
        >()
        const result = await parseWithSchemaAsync(schema)
        if (result.errors) return result.errors
        expectTypeOf(result.value).toEqualTypeOf<string>()
        return undefined
      }}
    >
      {(group) => (
        <group.Field
          name="age"
          validators={[
            {
              run: async (context) => {
                expectTypeOf(context.parseWithSchema).toEqualTypeOf<
                  ParseWithSchema<number | null, Array<StandardSchemaV1Issue>>
                >()
                expectTypeOf(context.parseWithSchemaAsync).toEqualTypeOf<
                  ParseWithSchemaAsync<
                    number | null,
                    Array<StandardSchemaV1Issue>
                  >
                >()
                // @ts-expect-error Fields do not receive error-map helpers.
                void context.createErrorMap
                // @ts-expect-error Fields do not provide validator outputs.
                void context.createOutput
                // @ts-expect-error Field schemas cannot widen the field's value type.
                context.parseWithSchema(z.string())
                // @ts-expect-error Custom field input must match the field's value type.
                context.parseWithSchemaAsync(z.number(), '1')
                const result = await context.parseWithSchemaAsync(
                  z.number().transform(String),
                )
                expectTypeOf(result).toEqualTypeOf<
                  ParseResult<string, Array<StandardSchemaV1Issue>>
                >()
                if (result.errors) {
                  expectTypeOf(result.errors[0]?.path).toEqualTypeOf<
                    StandardSchemaV1Issue['path']
                  >()
                  return result.errors
                }
                expectTypeOf(result.value).toEqualTypeOf<string>()
                return undefined
              },
            },
          ]}
        >
          {() => null}
        </group.Field>
      )}
    </form.FormGroup>
  )
}
