import { describe, expectTypeOf, it } from 'vitest'
import type {
  BaseFieldApi,
  BaseFormApi,
  FieldApi,
  FieldMeta,
  FieldReader,
  FieldState,
  FormApi,
  FormField,
  MutableFieldApi,
  ReadonlyFormField,
  ScopedErrorTypes,
  ValidationIssue,
} from '../../src'

type TextInput = MutableFieldApi<string | null, string, any, Owner>
type Language = 'en' | 'fr'
type Issue = { message: string }
type Owner = { id: number }

declare const baseField: BaseFieldApi<string[], Issue, BaseFormApi>
declare const concrete: FieldApi<string, Issue, Owner>
declare const input: TextInput
declare function acceptAnyField<T extends FieldApi<any, any, any>>(
  field: T,
): void

describe('BaseFieldApi', () => {
  it('keeps shallow reads, blur and reset', () => {
    expectTypeOf(baseField.value).toEqualTypeOf<string[]>()
    expectTypeOf(baseField.store.get().value).toEqualTypeOf<string[]>()
    baseField.handleBlur()
    baseField.reset({ keepErrors: true })
    // @ts-expect-error Cannot supply a replacement value
    baseField.value = []
    // @ts-expect-error No change handler
    baseField.handleChange([])
    // @ts-expect-error No array mutations
    baseField.clearValues()
    expectTypeOf(baseField.form).toEqualTypeOf<BaseFormApi>()
    // @ts-expect-error Cannot replace the owning form
    baseField.form = profileName.form
  })

  it('allows wider reads and keeps errors invariant', () => {
    type Field = BaseFieldApi<Language, { message: Language }, Owner>
    expectTypeOf<Field>().toExtend<
      BaseFieldApi<string, { message: Language }, Owner>
    >()
    expectTypeOf<Field>().not.toExtend<BaseFieldApi<Language, Issue, Owner>>()
  })
})

type ProfileForm = FormApi<{ name: string }, ScopedErrorTypes>
declare const profileName: FieldApi<string, Issue, ProfileForm>

describe('FieldApi', () => {
  it('lets reusable fields observe the owning form', () => {
    const label: BaseFieldApi<string, Issue, BaseFormApi> = profileName
    const editor: MutableFieldApi<string, string, Issue, BaseFormApi> =
      profileName

    expectTypeOf(profileName.form).toEqualTypeOf<ProfileForm>()
    expectTypeOf(label.form.store.get().isSubmitting).toBeBoolean()
    expectTypeOf(editor.form).toEqualTypeOf<BaseFormApi>()
    editor.handleChange('Ada')
    // @ts-expect-error Cannot replace the owning form
    editor.form = profileName.form
    // @ts-expect-error Only the concrete owner accepts replacement values
    editor.form.reset({ name: 'Ada' })
  })

  it('retains the owning form and getter-only properties', () => {
    expectTypeOf(concrete.form).toEqualTypeOf<Owner>()
    concrete.value = 'Ada'
    const { store, meta, errors } = concrete
    // @ts-expect-error Getter only
    concrete.name = 'other'
    // @ts-expect-error Getter only
    concrete.store = store
    // @ts-expect-error Getter only
    concrete.meta = meta
    // @ts-expect-error Getter only
    concrete.errors = errors
  })

  it('accepts only consumers whose reads and writes fit', () => {
    acceptAnyField(concrete)
    expectTypeOf(concrete).toExtend<BaseFieldApi<string | null, Issue, Owner>>()
    expectTypeOf(concrete).toExtend<TextInput>()
    expectTypeOf<FieldApi<string | null, Issue, Owner>>().toExtend<TextInput>()
    expectTypeOf<FieldApi<Language, Issue, Owner>>().not.toExtend<TextInput>()
    expectTypeOf<
      FieldApi<string | undefined, Issue, Owner>
    >().not.toExtend<TextInput>()
    expectTypeOf(concrete).not.toExtend<
      MutableFieldApi<unknown, unknown, any, Owner>
    >()
  })
})

describe('MutableFieldApi', () => {
  it('disables every array operation for scalar writes', () => {
    expectTypeOf(input.swapValues).toBeNever()
    expectTypeOf(input.moveValue).toBeNever()
    expectTypeOf(input.pushValue).toBeNever()
    expectTypeOf(input.insertValue).toBeNever()
    expectTypeOf(input.clearValues).toBeNever()
    expectTypeOf(input.replaceValue).toBeNever()
    expectTypeOf(input.removeValue).toBeNever()
    expectTypeOf(input.filterValues).toBeNever()
  })
})

declare const items: MutableFieldApi<
  Array<string | number> | string | null,
  string[],
  any,
  Owner
>
declare const unknownField: MutableFieldApi<unknown, unknown, any, Owner>
declare const anyField: FieldApi<any, any, any>

describe('MutableFieldApi array methods', () => {
  it('accepts consumers that read wider arrays or write narrower arrays', () => {
    type Strings = FieldApi<string[], Issue, Owner>
    type Nullable = FieldApi<string[] | null, Issue, Owner>
    type TextList = MutableFieldApi<string[] | null, string[], Issue, Owner>
    type Mixed = Array<string | number>

    expectTypeOf<Strings>().toExtend<TextList>()
    expectTypeOf<Nullable>().toExtend<TextList>()
    expectTypeOf<FieldApi<Mixed, Issue, Owner>>().toExtend<
      MutableFieldApi<Mixed, string[], Issue, Owner>
    >()
    expectTypeOf<Strings>().not.toExtend<
      MutableFieldApi<Mixed, Mixed, Issue, Owner>
    >()
  })

  it('writes strings and filters the array portion of reads', () => {
    items.pushValue('a')
    items.insertValue(0, 'b')
    items.replaceValue(0, 'c')
    // @ts-expect-error Numbers are read only
    items.pushValue(1)
    // @ts-expect-error Numbers are read only
    items.insertValue(0, 1)
    // @ts-expect-error Numbers are read only
    items.replaceValue(0, 1)
    items.swapValues(0, 1)
    items.moveValue(0, 1)
    items.removeValue(0)
    items.clearValues()
    items.filterValues(
      (item, index, array) => {
        expectTypeOf(item).toEqualTypeOf<string | number>()
        expectTypeOf(index).toEqualTypeOf<number>()
        expectTypeOf(array).toEqualTypeOf<Array<string | number>>()
        return true
      },
      { thisArg: {}, markAsTouched: false },
    )
  })

  it('supports any and unknown writes', () => {
    anyField.pushValue(1)
    unknownField.pushValue('a')
    unknownField.filterValues((item, _index, array) => {
      expectTypeOf(item).toBeUnknown()
      expectTypeOf(array).toEqualTypeOf<readonly unknown[]>()
      return true
    })
  })
})

type ProfileField<T> = FieldApi<T, Issue, ProfileForm>
declare const nullable: ProfileField<string | null>
declare const language: ProfileField<Language>
declare const nullableLanguage: ProfileField<Language | null>
declare const optional: ProfileField<string | undefined>
declare const unknownValue: ProfileField<unknown>
declare const anyValue: ProfileField<any>
declare const strings: ProfileField<string[]>

declare function readText(field: ReadonlyFormField<string>): void
declare function editText(field: FormField<string>): void
declare function editNullable(field: FormField<string | null, string>): void
declare function writeText(field: FormField<unknown, string>): void

describe('FieldReader', () => {
  it('widens field values and resolved errors through state and metadata', () => {
    type Coded = Issue & { code: string }
    type Narrow = FieldReader<'en', Coded, Owner>
    type Wide = FieldReader<string, ValidationIssue, Owner>
    expectTypeOf<Narrow>().toExtend<Wide>()
    expectTypeOf<Wide>().not.toExtend<Narrow>()
    expectTypeOf<FieldState<'en', Coded>>().toExtend<
      FieldState<string, ValidationIssue>
    >()
    expectTypeOf<FieldApi<string, unknown, Owner>>().toExtend<Wide>()
    expectTypeOf<FieldApi<string, unknown, Owner>['errors']>().toEqualTypeOf<
      Array<ValidationIssue>
    >()
  })
})

describe('ReadonlyFormField', () => {
  it('accepts any field by default and keeps shallow reads and the owning form', () => {
    const field: ReadonlyFormField = unknownValue
    const list: ReadonlyFormField<string[]> = strings
    expectTypeOf(field.value).toBeUnknown()
    expectTypeOf(list.store.get().value).toEqualTypeOf<string[]>()
    expectTypeOf(list.meta).toEqualTypeOf<FieldMeta<Issue>>()
    expectTypeOf(list.errors).toEqualTypeOf(list.meta.errors)
    expectTypeOf(list.form).toEqualTypeOf<BaseFormApi>()
    list.form.store.get()
    expectTypeOf(list.form.state.isSubmitting).toBeBoolean()
    list.form.reset()
    list.form.validate('change')
    list.handleBlur()
    list.reset()
    // @ts-expect-error Cannot supply replacement values
    list.form.reset({ name: 'Ada' })
    // @ts-expect-error Readonly value
    list.value = []
    // @ts-expect-error No change handler
    list.handleChange([])
    // @ts-expect-error No array operations
    list.pushValue('a')
    // @ts-expect-error Even a never writer requires a mutable field
    const mutable: FormField<unknown, never> = list
  })
})

declare const stringEditor: FormField<string>
declare const nullableEditor: FormField<string | null>
declare const textEditor: FormField<string | null, string>
declare const mixedList: ProfileField<string[] | readonly [number, number]>
declare const mixedValue: ProfileField<string | string[]>
declare const numbersAndStrings: FormField<Array<string | number>>
declare const stringList: FormField<string[]>
declare const nullableList: FormField<string[] | null>
declare const anything: FormField<any>
declare const unrestricted: FormField<unknown>

describe('FormField', () => {
  it('matches the entire read type and accepts every required write', () => {
    readText(profileName)
    editText(profileName)
    editNullable(profileName)
    writeText(profileName)

    // @ts-expect-error May read null
    readText(nullable)
    // @ts-expect-error May read null
    editText(nullable)
    editNullable(nullable)
    writeText(nullable)

    readText(language)
    // @ts-expect-error Cannot write arbitrary strings
    editText(language)
    // @ts-expect-error Cannot write arbitrary strings
    editNullable(language)
    // @ts-expect-error Cannot write arbitrary strings
    writeText(language)

    // @ts-expect-error May read null
    readText(nullableLanguage)
    // @ts-expect-error May read null
    editText(nullableLanguage)
    // @ts-expect-error Cannot write arbitrary strings
    editNullable(nullableLanguage)
    // @ts-expect-error Cannot write arbitrary strings
    writeText(nullableLanguage)

    // @ts-expect-error May read undefined
    readText(optional)
    // @ts-expect-error May read undefined
    editText(optional)
    // @ts-expect-error May read undefined
    editNullable(optional)
    writeText(optional)

    // @ts-expect-error Unknown value
    readText(unknownValue)
    // @ts-expect-error Unknown value
    editText(unknownValue)
    // @ts-expect-error Unknown value
    editNullable(unknownValue)
    writeText(unknownValue)

    readText(anyValue)
    editText(anyValue)
    editNullable(anyValue)
    writeText(anyValue)
    // @ts-expect-error The component could write anything
    const writer: FormField<unknown> = profileName
    // @ts-expect-error Mutable fields require a read type
    const missing: FormField = profileName
    // @ts-expect-error Writes must fit reads
    type Invalid = FormField<string, number>
  })

  it('allows wider reads and narrower writes when forwarding fields', () => {
    editNullable(nullableEditor)
    writeText(textEditor)
    writeText(unrestricted)
    readText(stringEditor)
    // @ts-expect-error The child could write null
    const wider: FormField<string | null> = textEditor
    const noWrites: FormField<unknown, never> = stringList
    // @ts-expect-error Cannot supply a replacement
    noWrites.handleChange([])
    // @ts-expect-error No array writes
    noWrites.clearValues()
    // @ts-expect-error Scalar writes
    textEditor.pushValue('a')
  })

  it('uses the full read type in updaters even after narrowing', () => {
    if (textEditor.value !== null) {
      textEditor.handleChange((prev) => prev ?? '')
      // @ts-expect-error The previous value could be null
      textEditor.handleChange((prev) => prev)
    }
    // @ts-expect-error Only strings can be written
    textEditor.handleChange(null)
    // @ts-expect-error Only strings can be assigned
    textEditor.value = null
    textEditor.value = 'Ada'
  })

  it('excludes fixed tuples from writes but keeps their elements in filters', () => {
    type Pair = readonly [number, number]
    const field: FormField<string[] | Pair> = mixedList
    field.pushValue('a')
    // @ts-expect-error Only the tuple contains numbers
    field.replaceValue(0, 1)
    field.filterValues((item, _, array) => {
      expectTypeOf(item).toEqualTypeOf<string | number>()
      expectTypeOf(array).toEqualTypeOf<string[] | Pair>()
      return true
    })
    const pairWriter: FormField<string[] | Pair, Pair> = mixedList
    // @ts-expect-error The only writable value is a fixed tuple
    pairWriter.clearValues()
  })

  it('enables array methods when a write union includes an array', () => {
    const mixed: FormField<string | string[]> = mixedValue
    if (Array.isArray(mixedValue.value)) mixedValue.pushValue('a')
    if (Array.isArray(mixed.value)) {
      mixed.pushValue('a')
      // @ts-expect-error The array only accepts strings
      mixed.pushValue(1)
    }
    const list: FormField<string | string[], string[]> = mixed
    if (Array.isArray(list.value)) {
      list.pushValue('a')
      list.filterValues((item, _, array) => {
        expectTypeOf(array).toEqualTypeOf<string[]>()
        return item.length > 0
      })
    }
    const scalar: FormField<string | string[], string> = mixed
    // @ts-expect-error Only the read type includes an array
    scalar.pushValue('a')
    const clear = scalar.clearValues
    // @ts-expect-error Extracting the method does not enable it
    clear()
    // @ts-expect-error The parent could write a scalar
    const parent: FormField<string | string[]> = list
  })

  it('uses write elements for mutations and read elements for filtering', () => {
    const list: FormField<Array<string | number>, string[]> = numbersAndStrings
    list.pushValue('a')
    list.insertValue(0, 'b')
    list.replaceValue(0, 'c')
    // @ts-expect-error Numbers are read only
    list.pushValue(1)
    // @ts-expect-error Numbers are read only
    list.insertValue(0, 1)
    // @ts-expect-error Numbers are read only
    list.replaceValue(0, 1)
    list.filterValues((item, _, array) => {
      expectTypeOf(item).toEqualTypeOf<string | number>()
      expectTypeOf(array).toEqualTypeOf<Array<string | number>>()
      return true
    })
    // @ts-expect-error The child could write numbers
    const wider: FormField<Array<string | number>> = stringList
    if (nullableList.value) nullableList.pushValue('a')
  })

  it('supports any and unknown writes while preserving the owning form', () => {
    const list: FormField<any> = strings
    const scalar: FormField<any> = profileName
    editText(anything)
    if (Array.isArray(list.value)) list.pushValue(1)
    if (Array.isArray(unrestricted.value)) unrestricted.pushValue('a')
    expectTypeOf(scalar.form).toEqualTypeOf<BaseFormApi>()
    // @ts-expect-error A specific form is still required
    const specific: FormField<any> & { readonly form: ProfileForm } = anything
  })
})
