import { expectTypeOf } from 'vitest'
import { z } from 'zod'
import { formOptions } from '../src'
import type {
  FieldErrorTarget,
  GetFormErrorTypes,
  ScopedErrorTypes,
  StandardSchemaV1Issue,
} from '../src'

type Issue<TSource extends string> = { message: string; source: TSource }

function callbackRouting(
  unionTarget: 'field' | 'self',
  widenedOptions: { fieldErrorTarget?: FieldErrorTarget },
) {
  const options = formOptions({
    defaultValues: { name: '' },
    validators: [
      {
        run: () => ({
          form: { message: '', source: 'form' as const },
          fields: { name: { message: '', source: 'default' as const } },
        }),
      },
      {
        fieldErrorTarget: 'field',
        run: () => ({
          fields: { name: { message: '', source: 'field' as const } },
        }),
      },
      {
        fieldErrorTarget: 'self',
        run: async ({ value, createOutput }) => {
          expectTypeOf(value).toEqualTypeOf<{ name: string }>()
          if (value.name) {
            return createOutput({
              fields: { name: { message: '', source: 'output' as const } },
            })
          }
          return {
            fields: { name: { message: '', source: 'self' as const } },
          }
        },
      },
      {
        fieldErrorTarget: 'field-and-self',
        run: () => ({
          fields: { name: { message: '', source: 'both' as const } },
        }),
      },
      {
        fieldErrorTarget: unionTarget,
        run: () => ({
          fields: { name: { message: '', source: 'union' as const } },
        }),
      },
      {
        ...widenedOptions,
        run: () => ({
          fields: { name: { message: '', source: 'widened' as const } },
        }),
      },
      {
        fieldErrorTarget: 'field',
        run: () => [
          { message: '', path: ['name'], source: 'ordinary' as const },
        ],
      },
    ],
    onSubmit: ({ createValidationError }) =>
      createValidationError({
        form: { message: '', source: 'submit form' as const },
        fields: { name: { message: '', source: 'submit field' as const } },
      }),
  })

  expectTypeOf<
    GetFormErrorTypes<
      typeof options.validators,
      ReturnType<NonNullable<typeof options.onSubmit>>
    >
  >().toEqualTypeOf<
    ScopedErrorTypes<
      | Issue<'form'>
      | Issue<'self'>
      | Issue<'both'>
      | Issue<'union'>
      | Issue<'widened'>
      | { message: string; path: string[]; source: 'ordinary' }
      | Issue<'submit form'>,
      | Issue<'default'>
      | Issue<'field'>
      | Issue<'both'>
      | Issue<'union'>
      | Issue<'widened'>
      | Issue<'submit field'>
    >
  >()
}

function schemaRouting(target: 'field-and-self' | 'self') {
  const schema = z.object({ name: z.string() })
  const self = formOptions({
    defaultValues: { name: '' },
    validators: [{ fieldErrorTarget: 'self', run: schema }],
  })
  expectTypeOf<
    GetFormErrorTypes<typeof self.validators, never>
  >().toEqualTypeOf<ScopedErrorTypes<StandardSchemaV1Issue, never>>()

  const both = formOptions({
    defaultValues: { name: '' },
    validators: [{ fieldErrorTarget: 'field-and-self', run: schema }],
  })
  expectTypeOf<
    GetFormErrorTypes<typeof both.validators, never>
  >().toEqualTypeOf<
    ScopedErrorTypes<StandardSchemaV1Issue, StandardSchemaV1Issue>
  >()

  const union = formOptions({
    defaultValues: { name: '' },
    validators: [{ fieldErrorTarget: target, run: schema }],
  })
  expectTypeOf<
    GetFormErrorTypes<typeof union.validators, never>
  >().toEqualTypeOf<
    ScopedErrorTypes<StandardSchemaV1Issue, StandardSchemaV1Issue>
  >()

  formOptions({
    defaultValues: { name: '' },
    validators: [
      // @ts-expect-error Direct schema validators constrain routing targets.
      { fieldErrorTarget: 'invalid', run: schema },
    ],
  })
  formOptions({
    defaultValues: { name: '' },
    validators: [
      // @ts-expect-error Callback validators constrain routing targets.
      { fieldErrorTarget: 'invalid', run: () => null },
    ],
  })
}
