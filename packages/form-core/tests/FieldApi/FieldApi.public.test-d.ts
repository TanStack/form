import { describe, expectTypeOf, it } from 'vitest'
import type { FieldApi, MutableFieldApi, ReadonlyFieldApi } from '../../src'

type TextInput = MutableFieldApi<string | null, string, any>
type Language = 'en' | 'fr'
type Issue = { message: string }
type Owner = { id: number }

declare const readonlyField: ReadonlyFieldApi<string[], Issue>
declare const concrete: FieldApi<string, Issue, Owner>
declare const input: TextInput
declare function acceptAnyField<T extends FieldApi<any, any, any>>(
  field: T,
): void

describe('ReadonlyFieldApi', () => {
  it('keeps shallow reads, blur and reset', () => {
    expectTypeOf(readonlyField.value).toEqualTypeOf<string[]>()
    expectTypeOf(readonlyField.atom.get().value).toEqualTypeOf<string[]>()
    readonlyField.handleBlur()
    readonlyField.reset({ keepErrors: true })
    // @ts-expect-error Cannot supply a replacement value
    readonlyField.value = []
    // @ts-expect-error No change handler
    readonlyField.handleChange([])
    // @ts-expect-error No array mutations
    readonlyField.clearValues()
    // @ts-expect-error No owning form
    readonlyField.form
  })

  it('allows wider reads and keeps errors invariant', () => {
    type Field = ReadonlyFieldApi<Language, { message: Language }>
    expectTypeOf<Field>().toExtend<
      ReadonlyFieldApi<string, { message: Language }>
    >()
    expectTypeOf<Field>().not.toExtend<ReadonlyFieldApi<Language, Issue>>()
  })
})

describe('FieldApi', () => {
  it('retains the owning form and getter-only properties', () => {
    expectTypeOf(concrete.form).toEqualTypeOf<Owner>()
    concrete.value = 'Ada'
    const { atom, meta, errors } = concrete
    // @ts-expect-error Getter only
    concrete.name = 'other'
    // @ts-expect-error Getter only
    concrete.atom = atom
    // @ts-expect-error Getter only
    concrete.meta = meta
    // @ts-expect-error Getter only
    concrete.errors = errors
  })

  it('accepts only consumers whose reads and writes fit', () => {
    acceptAnyField(concrete)
    expectTypeOf(concrete).toExtend<ReadonlyFieldApi<string | null, Issue>>()
    expectTypeOf(concrete).toExtend<TextInput>()
    expectTypeOf<FieldApi<string | null, Issue, Owner>>().toExtend<TextInput>()
    expectTypeOf<FieldApi<Language, Issue, Owner>>().not.toExtend<TextInput>()
    expectTypeOf<
      FieldApi<string | undefined, Issue, Owner>
    >().not.toExtend<TextInput>()
    expectTypeOf(concrete).not.toExtend<
      MutableFieldApi<unknown, unknown, any>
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
  any
>
declare const unknownField: MutableFieldApi<unknown, unknown, any>
declare const anyField: FieldApi<any, any, any>

describe('MutableFieldApi array methods', () => {
  it('accepts consumers that read wider arrays or write narrower arrays', () => {
    type Strings = FieldApi<string[], Issue, Owner>
    type Nullable = FieldApi<string[] | null, Issue, Owner>
    type TextList = MutableFieldApi<string[] | null, string[], Issue>
    type Mixed = Array<string | number>

    expectTypeOf<Strings>().toExtend<TextList>()
    expectTypeOf<Nullable>().toExtend<TextList>()
    expectTypeOf<FieldApi<Mixed, Issue, Owner>>().toExtend<
      MutableFieldApi<Mixed, string[], Issue>
    >()
    expectTypeOf<Strings>().not.toExtend<MutableFieldApi<Mixed, Mixed, Issue>>()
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
