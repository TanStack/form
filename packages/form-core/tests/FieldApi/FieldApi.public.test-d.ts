import { describe, expectTypeOf, it } from 'vitest'
import type {
  FieldApi,
  FormApi,
  MutableFieldApi,
  ReadonlyFieldApi,
  ReadonlyFormApi,
  ScopedErrorTypes,
} from '../../src'

type TextInput = MutableFieldApi<string | null, string, any, Owner>
type Language = 'en' | 'fr'
type Issue = { message: string }
type Owner = { id: number }

declare const readonlyField: ReadonlyFieldApi<string[], Issue, ReadonlyFormApi>
declare const concrete: FieldApi<string, Issue, Owner>
declare const input: TextInput
declare function acceptAnyField<T extends FieldApi<any, any, any>>(
  field: T,
): void

describe('ReadonlyFieldApi', () => {
  it('keeps shallow reads, blur and reset', () => {
    expectTypeOf(readonlyField.value).toEqualTypeOf<string[]>()
    expectTypeOf(readonlyField.store.get().value).toEqualTypeOf<string[]>()
    readonlyField.handleBlur()
    readonlyField.reset({ keepErrors: true })
    // @ts-expect-error Cannot supply a replacement value
    readonlyField.value = []
    // @ts-expect-error No change handler
    readonlyField.handleChange([])
    // @ts-expect-error No array mutations
    readonlyField.clearValues()
    expectTypeOf(readonlyField.form).toEqualTypeOf<ReadonlyFormApi>()
    // @ts-expect-error Cannot replace the owning form
    readonlyField.form = profileName.form
  })

  it('allows wider reads and keeps errors invariant', () => {
    type Field = ReadonlyFieldApi<Language, { message: Language }, Owner>
    expectTypeOf<Field>().toExtend<
      ReadonlyFieldApi<string, { message: Language }, Owner>
    >()
    expectTypeOf<Field>().not.toExtend<
      ReadonlyFieldApi<Language, Issue, Owner>
    >()
  })
})

type ProfileForm = FormApi<{ name: string }, ScopedErrorTypes>
declare const profileName: FieldApi<string, Issue, ProfileForm>

describe('FieldApi', () => {
  it('lets reusable fields observe the owning form', () => {
    const label: ReadonlyFieldApi<string, Issue, ReadonlyFormApi> = profileName
    const editor: MutableFieldApi<string, string, Issue, ReadonlyFormApi> =
      profileName

    expectTypeOf(profileName.form).toEqualTypeOf<ProfileForm>()
    expectTypeOf(label.form.store.get().isSubmitting).toBeBoolean()
    expectTypeOf(editor.form).toEqualTypeOf<ReadonlyFormApi>()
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
    expectTypeOf(concrete).toExtend<
      ReadonlyFieldApi<string | null, Issue, Owner>
    >()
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
