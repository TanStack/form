import { expectTypeOf, test } from 'vitest'
import type {
  AnyFieldApi,
  AnyFormApi,
  FieldApi,
  FormApi,
  FormField,
  InferredFieldApi,
  ReadonlyFormField,
  ScopedErrorTypes,
  TanStackForm,
  ValidationIssue,
} from '../../../src/index'

declare const booleanField: FormField<boolean>
declare const unknownField: FormField<unknown>
declare const neverField: FormField<never>

test('erases form values and errors while preserving the core-object shims', () => {
  expectTypeOf<TanStackForm>().toEqualTypeOf<FormApi<any, any, any>>()
  expectTypeOf<TanStackForm<any>>().toEqualTypeOf<TanStackForm>()
  expectTypeOf<AnyFormApi>().toEqualTypeOf<FormApi<any, any, any>>()
  expectTypeOf<AnyFieldApi>().toEqualTypeOf<
    FieldApi<any, any, FormApi<any, any, any>>
  >()
  expectTypeOf<AnyFieldApi['name']>().toEqualTypeOf<string>()
})

test('accepts a literal field for reading but rejects wider writes', () => {
  type StatusField = InferredFieldApi<
    { status: 'draft' },
    'status',
    'draft',
    [],
    ScopedErrorTypes<never, never>
  >
  expectTypeOf<StatusField>().toExtend<ReadonlyFormField<string>>()
  expectTypeOf<StatusField>().not.toExtend<FormField<string>>()
  expectTypeOf<ReadonlyFormField['name']>().toEqualTypeOf<string>()
  expectTypeOf<ReadonlyFormField['value']>().toBeUnknown()
  expectTypeOf<ReadonlyFormField['errors']>().toEqualTypeOf<
    Array<ValidationIssue>
  >()
})

test('checks concrete field updates and preserves unknown and never', () => {
  expectTypeOf(booleanField.name).toEqualTypeOf<string>()
  expectTypeOf(booleanField.value).toEqualTypeOf<boolean>()
  booleanField.handleChange(true)
  booleanField.handleChange((previous) => {
    expectTypeOf(previous).toEqualTypeOf<boolean>()
    return !previous
  })
  // @ts-expect-error A boolean annotation rejects string values.
  booleanField.handleChange('yes')
  // @ts-expect-error An updater must return a boolean.
  booleanField.handleChange(() => 'yes')
  // @ts-expect-error The field value remains invariant.
  const stringField: FormField<string> = booleanField
  void stringField

  expectTypeOf(unknownField.name).toEqualTypeOf<string>()
  expectTypeOf(unknownField.value).toBeUnknown()
  unknownField.handleChange('a value')
  expectTypeOf(neverField.name).toEqualTypeOf<string>()
  expectTypeOf(neverField.value).toBeNever()
  // @ts-expect-error A never-valued field accepts no concrete value.
  neverField.handleChange(false)
})

test('preserves the renamed field inference type and its generic parameters', () => {
  type Issue = { message: string; source: 'field' }
  type Validators = [{ triggers: []; run: () => Issue }]
  expectTypeOf<
    InferredFieldApi<
      { enabled: boolean },
      'enabled',
      boolean,
      Validators,
      ScopedErrorTypes<never, never>
    >
  >().toEqualTypeOf<
    FieldApi<
      boolean,
      Issue,
      FormApi<{ enabled: boolean }, ScopedErrorTypes<never, never>>
    >
  >()
})
