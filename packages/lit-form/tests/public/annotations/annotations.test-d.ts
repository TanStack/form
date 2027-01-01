import { expectTypeOf, test } from 'vitest'
import type {
  AnyFieldApi,
  AnyFormApi,
  FieldApi,
  FormApi,
  FormField,
  ReadonlyFormField,
  TanStackForm,
  TanStackFormController,
  ValidationIssue,
} from '../../../src/index.js'

declare const booleanField: FormField<boolean>
declare const unknownField: FormField<unknown>
declare const neverField: FormField<never>
declare const coreForm: AnyFormApi
declare const controller: TanStackForm

test('erases controller values and errors while preserving core-object shims', () => {
  expectTypeOf<TanStackForm>().toEqualTypeOf<
    TanStackFormController<any, any, any, any, any, any>
  >()
  expectTypeOf<TanStackForm<any>>().toEqualTypeOf<TanStackForm>()
  expectTypeOf<TanStackForm['api']>().toEqualTypeOf<FormApi<any, any, any>>()
  expectTypeOf<AnyFormApi>().toEqualTypeOf<FormApi<any, any, any>>()
  expectTypeOf<AnyFieldApi>().toEqualTypeOf<
    FieldApi<any, any, FormApi<any, any, any>>
  >()
  expectTypeOf<AnyFieldApi['name']>().toEqualTypeOf<string>()

  const api: AnyFormApi = controller.api
  // @ts-expect-error A core form object is not a Lit controller.
  const form: TanStackForm = coreForm
  // @ts-expect-error The compatibility shim accepts the controller's core API.
  const shim: AnyFormApi = controller
  void api
  void form
  void shim
})

test('reads field names and errors without knowing the value type', () => {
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
