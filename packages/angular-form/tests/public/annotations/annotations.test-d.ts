import { expectTypeOf, test } from 'vitest'
import type {
  AngularForm,
  AngularFormField,
  AnyFieldApi,
  AnyFormApi,
  FieldApi,
  FormApi,
  ScopedErrorTypes,
  TanStackFieldApi,
  ValidationIssue,
} from '../../../src/index'

declare const booleanField: AngularFormField<boolean>
declare const unknownField: AngularFormField<unknown>
declare const neverField: AngularFormField<never>

test('erases form values and errors while preserving the core-object shims', () => {
  expectTypeOf<AngularForm>().toEqualTypeOf<FormApi<any, any, any>>()
  expectTypeOf<AngularForm<any>>().toEqualTypeOf<AngularForm>()
  expectTypeOf<AnyFormApi>().toEqualTypeOf<FormApi<any, any, any>>()
  expectTypeOf<AnyFieldApi>().toEqualTypeOf<
    FieldApi<any, any, any, FormApi<any, any, any>>
  >()
  expectTypeOf<AnyFieldApi['name']>().toBeAny()
})

test('keeps canonical field names as strings when the value is erased', () => {
  expectTypeOf<AngularFormField>().toEqualTypeOf<
    FieldApi<string, any, any, FormApi<any, any, any>>
  >()
  expectTypeOf<AngularFormField<any>>().toEqualTypeOf<AngularFormField>()
  expectTypeOf<AngularFormField['name']>().toEqualTypeOf<string>()
  expectTypeOf<AngularFormField['value']>().toBeAny()
  expectTypeOf<AngularFormField['form']>().toEqualTypeOf<
    FormApi<any, any, any>
  >()
  expectTypeOf<AngularFormField['errors']>().toEqualTypeOf<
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
  const stringField: AngularFormField<string> = booleanField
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
    TanStackFieldApi<
      { enabled: boolean },
      'enabled',
      boolean,
      Validators,
      ScopedErrorTypes<never, never>
    >
  >().toEqualTypeOf<
    FieldApi<
      'enabled',
      boolean,
      Issue,
      FormApi<{ enabled: boolean }, ScopedErrorTypes<never, never>>
    >
  >()
})
