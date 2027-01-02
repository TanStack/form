import { expectTypeOf } from 'vitest'
import { z } from 'zod'
import { formOptions } from '../src'
import type {
  BaseSubmitContext,
  CreatedSubmitErrorMap,
  FieldValidatorContext,
  FormGroupValidatorContext,
  FormValidatorClientContext,
  FormValidatorPreprocessContext,
  FormValidatorServerContext,
  GetFormErrorTypes,
  ParseResult,
  ParseWithSchema,
  ParseWithSchemaAsync,
  ScopedErrorTypes,
  ValidationErrorMapHelper,
  ValidationIssue,
} from '../src'

type Values = { age: number | null }
const schema = z.object({ age: z.number() }).transform(({ age }) => String(age))

expectTypeOf<
  Extract<
    'parseIssues',
    | keyof FormValidatorClientContext<Values, 'change', undefined>
    | keyof FormValidatorPreprocessContext<Values, 'mount'>
    | keyof FormValidatorServerContext<Values, 'server'>
    | keyof FormGroupValidatorContext<Values, Values, undefined>
    | keyof FieldValidatorContext<number | null, Values, undefined>
    | keyof BaseSubmitContext<Values>
  >
>().toEqualTypeOf<never>()

function formParsingTypes() {
  const options = formOptions({
    defaultValues: { age: null } as Values,
    validators: [
      {
        triggers: ['mount', 'server', 'change'],
        fieldErrorTarget: 'self',
        run: ({ parseWithSchema, parseWithSchemaAsync, createOutput }) => {
          expectTypeOf(parseWithSchema).toEqualTypeOf<
            ParseWithSchema<Values, ValidationErrorMapHelper<Values>>
          >()
          expectTypeOf(parseWithSchemaAsync).toEqualTypeOf<
            ParseWithSchemaAsync<Values, ValidationErrorMapHelper<Values>>
          >()
          const result = parseWithSchema(schema, { age: 42 })
          expectTypeOf(result).toEqualTypeOf<
            ParseResult<string, ValidationErrorMapHelper<Values>>
          >()
          expectTypeOf(parseWithSchemaAsync(schema)).toEqualTypeOf<
            Promise<ParseResult<string, ValidationErrorMapHelper<Values>>>
          >()

          if (result.errors) {
            result.errors.addFormError('Invalid')
            result.errors.addFieldError('age', 'Required')
            result.errors.fields.age = [{ message: 'Required' }]
            // @ts-expect-error Error maps use the context's field paths.
            result.errors.addFieldError('missing', 'Required')
            // @ts-expect-error A failed parse has no output value.
            void result.value
            return result.errors
          }
          expectTypeOf(result.success).toEqualTypeOf<true>()
          expectTypeOf(result.value).toEqualTypeOf<string>()
          return createOutput(result.value)
        },
      },
      {
        run: async ({ parseWithSchemaAsync }) => {
          const result = await parseWithSchemaAsync(schema)
          if (!result.success) return result.errors
          expectTypeOf(result.value).toEqualTypeOf<string>()
          expectTypeOf(result.errors).toEqualTypeOf<undefined>()
          return undefined
        },
      },
    ],
    onSubmit: async ({
      parseWithSchema,
      parseWithSchemaAsync,
      validatorOutputs,
    }) => {
      expectTypeOf(validatorOutputs).toEqualTypeOf<
        [string | undefined, undefined]
      >()
      expectTypeOf(parseWithSchema).toEqualTypeOf<
        ParseWithSchema<Values, CreatedSubmitErrorMap<Values>>
      >()
      expectTypeOf(parseWithSchemaAsync).toEqualTypeOf<
        ParseWithSchemaAsync<Values, CreatedSubmitErrorMap<Values>>
      >()
      const result = await parseWithSchemaAsync(schema)
      if (result.errors) {
        expectTypeOf(result.errors).toEqualTypeOf<
          CreatedSubmitErrorMap<Values>
        >()
        return result.errors
      }
      expectTypeOf(result.value).toEqualTypeOf<string>()
      return undefined
    },
  })

  expectTypeOf<
    GetFormErrorTypes<
      typeof options.validators,
      ReturnType<NonNullable<typeof options.onSubmit>>
    >
  >().toEqualTypeOf<ScopedErrorTypes<ValidationIssue, ValidationIssue>>()
  expectTypeOf<
    FormValidatorClientContext<Values, 'change', undefined>['parseWithSchema']
  >().toEqualTypeOf<ParseWithSchema<Values, ValidationErrorMapHelper<Values>>>()
  expectTypeOf<
    FormValidatorServerContext<Values, 'server'>['parseWithSchemaAsync']
  >().toEqualTypeOf<
    ParseWithSchemaAsync<Values, ValidationErrorMapHelper<Values>>
  >()
}

function schemaInputCompatibility() {
  formOptions({
    defaultValues: { age: null } as Values,
    validators: [
      {
        run: ({ parseWithSchema, parseWithSchemaAsync }) => {
          parseWithSchema(schema)
          parseWithSchemaAsync(schema, { age: 1 })
          // @ts-expect-error Unrelated schema properties cannot widen the context value type.
          parseWithSchema(z.object({ age: z.string() }))
          // @ts-expect-error Primitive schemas cannot parse this context.
          parseWithSchemaAsync(z.string())
          // @ts-expect-error Unknown schema input is incompatible with concrete context values.
          parseWithSchema(z.unknown())
          // @ts-expect-error Coercion schemas must declare a compatible input type.
          parseWithSchemaAsync(z.object({ age: z.coerce.number() }))
          parseWithSchema(z.object({ age: z.coerce.number<number>() }))
          // @ts-expect-error Custom values cannot widen the context value type.
          parseWithSchema(schema, { age: '1' })
          // @ts-expect-error Custom values must include the context's required properties.
          parseWithSchemaAsync(schema, {})
          // @ts-expect-error Custom values cannot introduce unrelated properties.
          parseWithSchema(schema, { age: 1, extra: true })
        },
      },
    ],
    onSubmit: ({ parseWithSchema, parseWithSchemaAsync }) => {
      // @ts-expect-error Submission parsing also fixes the context value type.
      parseWithSchema(z.object({ age: z.string() }))
      // @ts-expect-error Submission custom values must match that fixed type.
      parseWithSchemaAsync(schema, { age: '1' })
    },
  })

  formOptions({
    defaultValues: { name: '', age: null } as {
      name: string
      age: number | null
    },
    validators: [
      {
        run: ({ parseWithSchema, parseWithSchemaAsync }) => {
          // @ts-expect-error The schema input cannot omit required context properties.
          parseWithSchema(schema)
          // @ts-expect-error Both helpers reject schemas missing required properties.
          parseWithSchemaAsync(schema)
        },
      },
    ],
  })
}
