import { describe, expect, expectTypeOf, it } from 'vitest'
import {
  concatenatePaths,
  createFieldMap,
  deleteBy,
  determineFieldLevelErrorSourceAndValue,
  determineFormLevelErrorSourceAndValue,
  evaluate,
  getBy,
  makePathArray,
  mergeOpts,
  setBy,
  uuid,
} from '../src/index'

describe('getBy', () => {
  const structure = {
    name: 'Marc',
    kids: [
      { name: 'Stephen', age: 10, hobbies: ['soccer', 'reading'] },
      { name: 'Taylor', age: 15, hobbies: ['swimming', 'gaming'] },
    ],
    mother: {
      name: 'Lisa',
    },
    siblings: [
      {
        name: undefined,
      },
    ],
  }

  it('should get subfields by path', () => {
    expect(getBy(structure, 'name')).toBe(structure.name)
    expect(getBy(structure, 'mother.name')).toBe(structure.mother.name)
  })

  it('should get array subfields by path', () => {
    expect(getBy(structure, 'kids[0].name')).toBe(structure.kids[0]!.name)
    expect(getBy(structure, 'kids[0].age')).toBe(structure.kids[0]!.age)
  })

  it('should get nested array subfields by path', () => {
    expect(getBy(structure, 'kids[0].hobbies[0]')).toBe(
      structure.kids[0]!.hobbies[0],
    )

    expect(getBy(structure, 'kids[0].hobbies[1]')).toBe(
      structure.kids[0]!.hobbies[1],
    )
  })
})

describe('setBy', () => {
  const structure = {
    name: 'Marc',
    kids: [
      { name: 'Stephen', age: 10, hobbies: ['soccer', 'reading'] },
      { name: 'Taylor', age: 15, hobbies: ['swimming', 'gaming'] },
    ],
    mother: {
      name: 'Lisa',
    },
  }

  it('should set subfields by path', () => {
    expect(setBy(structure, 'name', 'Lisa').name).toBe('Lisa')
    expect(setBy(structure, 'mother.name', 'Tina').mother.name).toBe('Tina')
  })

  it('should set array subfields by path', () => {
    expect(setBy(structure, 'kids[0].name', 'Taylor').kids[0].name).toBe(
      'Taylor',
    )
    expect(setBy(structure, 'kids[0].age', 20).kids[0].age).toBe(20)
  })

  it('should set nested array subfields by path', () => {
    expect(
      setBy(structure, 'kids[0].hobbies[0]', 'swimming').kids[0].hobbies[0],
    ).toBe('swimming')
    expect(
      setBy(structure, 'kids[0].hobbies[1]', 'gaming').kids[0].hobbies[1],
    ).toBe('gaming')
  })

  it("should create an object if it doesn't exist", () => {
    expect(setBy(structure, 'father.name', 'John').father.name).toBe('John')
  })

  it('should create an array if it doesnt exist', () => {
    expect(setBy(structure, 'kids[2].name', 'John').kids[2].name).toBe('John')
  })

  it('should set a value in an object if the key is a number but the parent is an object', () => {
    const newStructure = setBy(structure, '5.name', 'John')
    expect(newStructure['5'].name).toBe('John')
    expect(newStructure).toStrictEqual({ ...structure, 5: { name: 'John' } })
  })

  it('should set a value in an array if the key is a number and the parent is an array', () => {
    const newStructure = setBy(structure, 'kids.2.name', 'John')
    expect(newStructure.kids[2].name).toBe('John')
    expect(newStructure).toStrictEqual({
      ...structure,
      kids: [...structure.kids, { name: 'John' }],
    })
  })

  it('should preserve arrays when setting them within other arrays', () => {
    const table: { field: { value: number }[][] } = {
      field: [
        [
          {
            value: 0,
          },
          {
            value: 1,
          },
        ],
        [
          {
            value: 2,
          },
        ],
      ],
    }

    const newTable = setBy(table, 'field[0][1].value', 2)
    expect(newTable.field).toStrictEqual([
      [
        {
          value: 0,
        },
        {
          value: 2,
        },
      ],
      [
        {
          value: 2,
        },
      ],
    ])
  })

  it('should correctly set a value on a key with leading zeros', () => {
    const initial = { name: 'test' }
    const result = setBy(initial, '01234', 'some-value')

    expect(result).toHaveProperty('01234')
    expect(result['01234']).toBe('some-value')

    expect(result).not.toHaveProperty('1234')
  })
})

describe('deleteBy', () => {
  const structure = {
    name: 'Marc',
    kids: [
      { name: 'Stephen', age: 10, hobbies: ['soccer', 'reading'] },
      { name: 'Taylor', age: 15, hobbies: ['swimming', 'gaming'] },
    ],
    mother: {
      name: 'Lisa',
    },
  }

  it('should delete subfields by path', () => {
    expect(deleteBy(structure, 'name').name).not.toBeDefined()
    expect(deleteBy(structure, 'mother.name').mother.name).not.toBeDefined()
  })

  it('should delete array subfields by path', () => {
    expect(deleteBy(structure, 'kids[0].name').kids[0].name).not.toBeDefined()
    expect(deleteBy(structure, 'kids[0].age').kids[0].age).not.toBeDefined()
  })

  it('should delete nested array subfields by path', () => {
    expect(deleteBy(structure, 'kids[0].hobbies[0]').kids[0].hobbies[0]).toBe(
      'reading',
    )
    expect(
      deleteBy(structure, 'kids[0].hobbies[1]').kids[0].hobbies[1],
    ).not.toBeDefined()
  })

  it('should delete non-existent paths like a noop', () => {
    expect(deleteBy(structure, 'nonexistent')).toBe(structure)
    expect(deleteBy(structure, 'nonexistent.nonexistent')).toBe(structure)
    expect(deleteBy(structure, 'kids[3].name')).toBe(structure)
    expect(deleteBy(structure, 'nonexistent[3].nonexistent')).toBe(structure)
    expect(deleteBy(structure, 'mother.address.city')).toBe(structure)
    expect(deleteBy(structure, ['kids', -1])).toBe(structure)
    expect(deleteBy(structure, [])).toBe(structure)
  })

  it('should not throw when deleting the length of an array', () => {
    const arr = [1]
    expect(deleteBy(arr, 'length')).toBe(arr)
    expect(deleteBy({ arr }, 'arr.length').arr).toBe(arr)
  })

  it('should keep holes in sparse arrays', () => {
    const sparse: Array<any> = [1, 2, 3, 5]
    delete sparse[1]
    const result = deleteBy(sparse, [3])
    expect(result.length).toBe(3)
    expect(result[0]).toBe(1)
    expect(1 in result).toBe(false)
    expect(result[2]).toBe(3)
    expect(deleteBy(sparse, [1])).toBe(sparse)
  })

  it('should keep other properties on arrays', () => {
    const arr: any = [1, 2]
    arr.foo = { x: 1, y: 2 }
    arr.bar = 'keep'
    arr[0.5] = 'metadata'
    expect(deleteBy(arr, 'foo').bar).toBe('keep')
    const nested = deleteBy(arr, 'foo.x')
    expect(nested.bar).toBe('keep')
    expect(nested.foo).toEqual({ y: 2 })
    const shifted = deleteBy(arr, [0])
    expect(shifted).toHaveLength(1)
    expect(shifted[0]).toBe(2)
    expect(shifted.bar).toBe('keep')
    expect(shifted[0.5]).toBe('metadata')
  })

  it('should preserve an own __proto__ property without changing the prototype', () => {
    const arr: any = [1, 2]
    Object.defineProperty(arr, '__proto__', {
      value: null,
      enumerable: true,
      configurable: true,
      writable: true,
    })

    const result = deleteBy(arr, [0])

    expect(result).toHaveLength(1)
    expect(result[0]).toBe(2)
    expect(Object.getPrototypeOf(result)).toBe(Array.prototype)
    expect(Object.getOwnPropertyDescriptor(result, '__proto__')?.value).toBe(
      null,
    )
    expect(result.filter((value: number) => value > 1)).toEqual([2])
  })

  it('should keep elements flat for array subclasses that do not spread in concat', () => {
    class NonSpreadingArray extends Array<number> {
      get [Symbol.isConcatSpreadable]() {
        return false
      }
    }
    const arr = new NonSpreadingArray(1, 2, 3)

    const result = deleteBy(arr, [1])

    expect(result).toHaveLength(2)
    expect(result[0]).toBe(1)
    expect(result[1]).toBe(3)
  })

  it('should delete elements when splice is shadowed', () => {
    const arr: any = [1, 2]
    arr.splice = 'metadata'

    const result = deleteBy(arr, [0])

    expect(result).toHaveLength(1)
    expect(result[0]).toBe(2)
    expect(result.splice).toBe('metadata')
  })

  it('should not evaluate enumerable accessors while copying arrays', () => {
    const arr: any = [1, 2]
    let reads = 0
    Object.defineProperty(arr, 'lazy', {
      enumerable: true,
      configurable: true,
      get() {
        reads++
        throw new Error('unavailable')
      },
    })

    const result = deleteBy(arr, [0])

    expect(result).toHaveLength(1)
    expect(result[0]).toBe(2)
    expect(reads).toBe(0)
    expect(Object.getOwnPropertyDescriptor(result, 'lazy')?.get).toBeTypeOf(
      'function',
    )
  })

  it('should not traverse inherited nested properties', () => {
    const obj = Object.create({ inner: { a: 1, b: 2 } })

    expect(deleteBy(obj, 'inner.a')).toBe(obj)
  })

  it('should delete fractional numeric properties without shifting elements', () => {
    const arr: any = ['A', 'B']
    arr[0.5] = 'metadata'
    arr.bar = 'keep'
    const result = deleteBy(arr, [0.5])
    expect(result).not.toBe(arr)
    expect(result).toHaveLength(2)
    expect(result[0]).toBe('A')
    expect(result[1]).toBe('B')
    expect(result[0.5]).toBeUndefined()
    expect(result.bar).toBe('keep')
    expect(arr[0.5]).toBe('metadata')
  })

  it('should not corrupt primitive values when deleting through them', () => {
    const withPrimitives = { name: 'Marc', count: 5, nested: null }
    expect(deleteBy(withPrimitives, 'name.first')).toBe(withPrimitives)
    expect(deleteBy(withPrimitives, 'count.value')).toBe(withPrimitives)
    expect(deleteBy(withPrimitives, 'count.value.deep')).toBe(withPrimitives)
    expect(deleteBy(withPrimitives, 'nested.value')).toBe(withPrimitives)
  })

  it('should now throw an error when deleting a path with numeric keys', () => {
    const structure2 = {
      123: 'a',
      b: {
        234: 'c',
      },
      d: {
        456: {
          e: 'f',
        },
      },
    }

    expect(() => deleteBy(structure2, '123')).not.toThrow()
    expect(() => deleteBy(structure2, 'b.234')).not.toThrow()
    expect(() => deleteBy(structure2, 'd.456.e')).not.toThrow()
  })
})

describe('makePathArray', () => {
  it('should convert chained property access', () => {
    expect(makePathArray('a')).toEqual(['a'])
    expect(makePathArray('a.b')).toEqual(['a', 'b'])
    expect(makePathArray('foo.bar.baz')).toEqual(['foo', 'bar', 'baz'])
  })

  it('should convert property access followed by array indeces', () => {
    expect(makePathArray('a[0]')).toEqual(['a', 0])
    expect(makePathArray('foo[1]')).toEqual(['foo', 1])
    expect(makePathArray('a.b[2]')).toEqual(['a', 'b', 2])
  })

  it('should convert chained array indeces', () => {
    expect(makePathArray('a[0][1]')).toEqual(['a', 0, 1])
    expect(makePathArray('foo[3][4][5]')).toEqual(['foo', 3, 4, 5])
  })

  it('should convert array indeces followed by property access', () => {
    expect(makePathArray('a[0].b')).toEqual(['a', 0, 'b'])
    expect(makePathArray('foo[1].bar')).toEqual(['foo', 1, 'bar'])
    expect(makePathArray('[2].bar')).toEqual([2, 'bar'])
    expect(makePathArray('[1][5].baz')).toEqual([1, 5, 'baz'])
  })

  it('should convert mixed chains of access', () => {
    expect(makePathArray('a.b[0].c[1].d')).toEqual(['a', 'b', 0, 'c', 1, 'd'])
    expect(makePathArray('x[0].y[1].z')).toEqual(['x', 0, 'y', 1, 'z'])
  })

  it('should handle deeply nested paths', () => {
    expect(makePathArray('a.b[0][1].c.d[2][3].e')).toEqual([
      'a',
      'b',
      0,
      1,
      'c',
      'd',
      2,
      3,
      'e',
    ])
  })

  it('should convert paths starting with multiple array indeces', () => {
    expect(makePathArray('[0][1]')).toEqual([0, 1])
    expect(makePathArray('[2][3].a')).toEqual([2, 3, 'a'])
    expect(makePathArray('[4][5][6].b[7]')).toEqual([4, 5, 6, 'b', 7])
  })

  it('should preserve leading zeros on purely numeric strings', () => {
    expect(makePathArray('01234')).toEqual(['01234'])
    expect(makePathArray('007')).toEqual(['007'])
  })

  it('should still convert non-leading-zero numbers to number types', () => {
    expect(makePathArray('12345')).toEqual([12345])
  })

  it('should keep digit-only segments past Number precision as strings', () => {
    expect(makePathArray('99999999999999999999')).toEqual([
      '99999999999999999999',
    ])
  })

  it('should treat lone "0" as the number 0', () => {
    expect(makePathArray('0')).toEqual([0])
    expect(makePathArray('a.0.b')).toEqual(['a', 0, 'b'])
  })

  it('should preserve leading zeros mid-path in both notations', () => {
    expect(makePathArray('a.01.b')).toEqual(['a', '01', 'b'])
    expect(makePathArray('a[01]')).toEqual(['a', '01'])
  })

  it('should return a defensive copy when given an array', () => {
    const input: Array<string | number> = ['a', 0, 'b']
    const out = makePathArray(input)
    expect(out).toEqual(input)
    expect(out).not.toBe(input)
  })

  it('should throw on non-string non-array input', () => {
    expect(() => makePathArray(null as any)).toThrow('Path must be a string.')
    expect(() => makePathArray(42 as any)).toThrow('Path must be a string.')
    expect(() => makePathArray({} as any)).toThrow('Path must be a string.')
  })

  it('should handle malformed input', () => {
    expect(makePathArray('a..b')).toEqual(['a', 'b'])
    expect(makePathArray(']a')).toEqual(['a'])
    expect(makePathArray('a]')).toEqual(['a'])
    expect(makePathArray('a[b[c')).toEqual(['a', 'b', 'c'])
    expect(makePathArray('a[b[c]')).toEqual(['a', 'b', 'c'])
    expect(makePathArray('')).toEqual([''])
    expect(makePathArray('.')).toEqual(['', ''])
    expect(makePathArray('[')).toEqual([''])
    expect(makePathArray('[]')).toEqual([''])
    expect(makePathArray('.a')).toEqual(['', 'a'])
    expect(makePathArray('a.')).toEqual(['a', ''])
    expect(makePathArray('a[')).toEqual(['a', ''])
    expect(makePathArray('..a')).toEqual(['', 'a'])
    expect(makePathArray('a..')).toEqual(['a', ''])
    expect(makePathArray('a[[')).toEqual(['a', ''])
    expect(makePathArray(']')).toEqual([''])
    expect(makePathArray('[[')).toEqual(['', ''])
    expect(makePathArray('[[0]')).toEqual(['', 0])

    // NOTE: This case differs from the previous implementation of makePathArray here:
    // https://github.com/TanStack/form/blob/24ac6ca47074f5f1478db6744fb8004312ee5cbe/packages/form-core/src/utils.ts#L158
    expect(makePathArray('a]b')).toEqual(['a', 'b'])
  })
})

describe('determineFormLevelErrorSourceAndValue', () => {
  describe('when a new form validator error exists', () => {
    it('should return the new form error with source "form"', () => {
      const result = determineFormLevelErrorSourceAndValue({
        newFormValidatorError: 'Form error',
        isPreviousErrorFromFormValidator: false,
        previousErrorValue: 'Field error',
      })

      expect(result).toEqual({
        newErrorValue: 'Form error',
        newSource: 'form',
      })
    })

    it('should return the new form error even if previous error was from form', () => {
      const result = determineFormLevelErrorSourceAndValue({
        newFormValidatorError: 'New form error',
        isPreviousErrorFromFormValidator: true,
        previousErrorValue: 'Old form error',
      })

      expect(result).toEqual({
        newErrorValue: 'New form error',
        newSource: 'form',
      })
    })
  })

  describe('when no new form validator error exists', () => {
    it('should clear the error if previous error was from form validator', () => {
      const result = determineFormLevelErrorSourceAndValue({
        newFormValidatorError: undefined,
        isPreviousErrorFromFormValidator: true,
        previousErrorValue: 'Old form error',
      })

      expect(result).toEqual({
        newErrorValue: undefined,
        newSource: undefined,
      })
    })

    it('should clear the error if new error is null and previous error was from form', () => {
      const result = determineFormLevelErrorSourceAndValue({
        newFormValidatorError: null,
        isPreviousErrorFromFormValidator: true,
        previousErrorValue: 'Old form error',
      })

      expect(result).toEqual({
        newErrorValue: undefined,
        newSource: undefined,
      })
    })

    it('should retain field error if previous error was from field', () => {
      const result = determineFormLevelErrorSourceAndValue({
        newFormValidatorError: undefined,
        isPreviousErrorFromFormValidator: false,
        previousErrorValue: 'Field error',
      })

      expect(result).toEqual({
        newErrorValue: 'Field error',
        newSource: 'field',
      })
    })

    it('should retain field error if new error is null and previous error was from field', () => {
      const result = determineFormLevelErrorSourceAndValue({
        newFormValidatorError: null,
        isPreviousErrorFromFormValidator: false,
        previousErrorValue: 'Field error',
      })

      expect(result).toEqual({
        newErrorValue: 'Field error',
        newSource: 'field',
      })
    })

    it('should handle case when previous error is null', () => {
      const result = determineFormLevelErrorSourceAndValue({
        newFormValidatorError: undefined,
        isPreviousErrorFromFormValidator: false,
        previousErrorValue: undefined,
      })

      expect(result).toEqual({
        newErrorValue: undefined,
        newSource: undefined,
      })
    })

    it('should handle case when previous error is undefined', () => {
      const result = determineFormLevelErrorSourceAndValue({
        newFormValidatorError: undefined,
        isPreviousErrorFromFormValidator: false,
        previousErrorValue: undefined,
      })

      expect(result).toEqual({
        newErrorValue: undefined,
        newSource: undefined,
      })
    })
  })

  describe('edge cases', () => {
    it('should handle complex previous error objects', () => {
      const complexError = { message: 'Complex field error', code: 456 }
      const result = determineFormLevelErrorSourceAndValue({
        newFormValidatorError: undefined,
        isPreviousErrorFromFormValidator: false,
        previousErrorValue: complexError,
      })

      expect(result).toEqual({
        newErrorValue: complexError,
        newSource: 'field',
      })
    })

    it('should treat falsy values as not errors', () => {
      // This is consistent with current behavior as of v1.1.2

      // Test with empty string
      const result1 = determineFormLevelErrorSourceAndValue({
        newFormValidatorError: undefined,
        isPreviousErrorFromFormValidator: true,
        previousErrorValue: '',
      })
      expect(result1).toEqual({
        newErrorValue: undefined,
        newSource: undefined,
      })

      // Test with 0
      const result2 = determineFormLevelErrorSourceAndValue({
        newFormValidatorError: undefined,
        isPreviousErrorFromFormValidator: true,
        previousErrorValue: 0,
      })
      expect(result2).toEqual({
        newErrorValue: undefined,
        newSource: undefined,
      })

      // Test with false
      const result3 = determineFormLevelErrorSourceAndValue({
        newFormValidatorError: undefined,
        isPreviousErrorFromFormValidator: true,
        previousErrorValue: false,
      })
      expect(result3).toEqual({
        newErrorValue: undefined,
        newSource: undefined,
      })
    })

    it('should prioritize form validator errors over field errors', () => {
      // Note that field level validation will prioritize field errors over form errors, this function is only used for form level validation
      const result = determineFormLevelErrorSourceAndValue({
        newFormValidatorError: 'Form error',
        isPreviousErrorFromFormValidator: false,
        previousErrorValue: 'Field error',
      })

      expect(result).toEqual({
        newErrorValue: 'Form error',
        newSource: 'form',
      })
    })
  })
})

describe('determineFieldLevelErrorSourceAndValue', () => {
  describe('when a field level error exists', () => {
    it('should prioritize field error over form error', () => {
      const result = determineFieldLevelErrorSourceAndValue({
        fieldLevelError: 'Field error',
        formLevelError: 'Form error',
      })

      expect(result).toEqual({
        newErrorValue: 'Field error',
        newSource: 'field',
      })
    })

    it('should return the field error when no form error exists', () => {
      const result = determineFieldLevelErrorSourceAndValue({
        fieldLevelError: 'Field error',
        formLevelError: undefined,
      })

      expect(result).toEqual({
        newErrorValue: 'Field error',
        newSource: 'field',
      })
    })

    it('should handle complex field error objects', () => {
      const complexError = { message: 'Complex field error', code: 123 }
      const result = determineFieldLevelErrorSourceAndValue({
        fieldLevelError: complexError,
        formLevelError: 'Form error',
      })

      expect(result).toEqual({
        newErrorValue: complexError,
        newSource: 'field',
      })
    })
  })

  describe('when no field level error exists', () => {
    it('should use form error when field error is undefined', () => {
      const result = determineFieldLevelErrorSourceAndValue({
        fieldLevelError: undefined,
        formLevelError: 'Form error',
      })

      expect(result).toEqual({
        newErrorValue: 'Form error',
        newSource: 'form',
      })
    })

    it('should use form error when field error is null', () => {
      const result = determineFieldLevelErrorSourceAndValue({
        fieldLevelError: null,
        formLevelError: 'Form error',
      })

      expect(result).toEqual({
        newErrorValue: 'Form error',
        newSource: 'form',
      })
    })

    it('should handle complex form error objects', () => {
      const complexError = { message: 'Complex form error', code: 789 }
      const result = determineFieldLevelErrorSourceAndValue({
        fieldLevelError: undefined,
        formLevelError: complexError,
      })

      expect(result).toEqual({
        newErrorValue: complexError,
        newSource: 'form',
      })
    })
  })

  describe('when neither field nor form level errors exist', () => {
    it('should clear the error when both are undefined', () => {
      const result = determineFieldLevelErrorSourceAndValue({
        fieldLevelError: undefined,
        formLevelError: undefined,
      })

      expect(result).toEqual({
        newErrorValue: undefined,
        newSource: undefined,
      })
    })

    it('should clear the error when both are null', () => {
      const result = determineFieldLevelErrorSourceAndValue({
        fieldLevelError: null,
        formLevelError: null,
      })

      expect(result).toEqual({
        newErrorValue: undefined,
        newSource: undefined,
      })
    })
  })

  describe('edge cases', () => {
    it('should treat empty string as not an error', () => {
      const result = determineFieldLevelErrorSourceAndValue({
        fieldLevelError: '',
        formLevelError: undefined,
      })

      expect(result).toEqual({
        newErrorValue: undefined,
        newSource: undefined,
      })
    })

    it('should treat zero as not an error', () => {
      const result = determineFieldLevelErrorSourceAndValue({
        fieldLevelError: 0,
        formLevelError: undefined,
      })

      expect(result).toEqual({
        newErrorValue: undefined,
        newSource: undefined,
      })
    })

    it('should treat false as not an error', () => {
      const result = determineFieldLevelErrorSourceAndValue({
        fieldLevelError: false,
        formLevelError: undefined,
      })

      expect(result).toEqual({
        newErrorValue: undefined,
        newSource: undefined,
      })
    })

    it('should prioritize field level errors over form level errors', () => {
      const result = determineFieldLevelErrorSourceAndValue({
        fieldLevelError: 'Field error',
        formLevelError: 'Form error',
      })

      expect(result).toEqual({
        newErrorValue: 'Field error',
        newSource: 'field',
      })
    })
  })
})

describe('evaluate', () => {
  it('should test equality between primitives', () => {
    const numbersTrue = evaluate(1, 1)
    expect(numbersTrue).toEqual(true)

    const stringFalse = evaluate('uh oh', '')
    expect(stringFalse).toEqual(false)

    const boolTrue = evaluate(true, true)
    expect(boolTrue).toEqual(true)

    const nullFalse = evaluate(null, {})
    expect(nullFalse).toEqual(false)

    const undefinedFalse = evaluate(undefined, null)
    expect(undefinedFalse).toEqual(false)
  })

  it('should test equality between arrays', () => {
    const arrayTrue = evaluate([], [])
    expect(arrayTrue).toEqual(true)

    const arrayDeepSearchTrue = evaluate([[1]], [[1]])
    expect(arrayDeepSearchTrue).toEqual(true)

    const arrayFalse = evaluate([], [''])
    expect(arrayFalse).toEqual(false)

    const arrayDeepFalse = evaluate([[1]], [])
    expect(arrayDeepFalse).toEqual(false)

    const arrayComplexFalse = evaluate([[{ test: 'true' }], null], [[1], {}])
    expect(arrayComplexFalse).toEqual(false)

    const arrayComplexTrue = evaluate(
      [[{ test: 'true' }], null],
      [[{ test: 'true' }], null],
    )
    expect(arrayComplexTrue).toEqual(true)
  })

  it('should test equality between objects', () => {
    const objTrue = evaluate({ test: 'same' }, { test: 'same' })
    expect(objTrue).toEqual(true)

    const objFalse = evaluate({ test: 'not' }, { test: 'same' })
    expect(objFalse).toEqual(false)

    const objDeepFalse = evaluate({ test: 'not' }, { test: { test: 'same' } })
    expect(objDeepFalse).toEqual(false)

    const objDeepArrFalse = evaluate({ test: [] }, { test: [[]] })
    expect(objDeepArrFalse).toEqual(false)

    const objNullFalse = evaluate({ test: '' }, null)
    expect(objNullFalse).toEqual(false)

    const objComplexFalse = evaluate(
      { test: { testTwo: '' }, arr: [[1]] },
      { test: { testTwo: false }, arr: [[1], [0]] },
    )
    expect(objComplexFalse).toEqual(false)

    const objComplexTrue = evaluate(
      { test: { testTwo: '' }, arr: [[1]] },
      { test: { testTwo: '' }, arr: [[1]] },
    )
    expect(objComplexTrue).toEqual(true)
  })

  it('should test equality between Date objects', () => {
    const date1 = new Date('2025-01-01T00:00:00.000Z')
    const date2 = new Date('2025-01-01T00:00:00.000Z')
    const date3 = new Date('2025-01-02T00:00:00.000Z')

    const dateTrue = evaluate(date1, date2)
    expect(dateTrue).toEqual(true)

    const dateFalse = evaluate(date1, date3)
    expect(dateFalse).toEqual(false)

    const dateObjectTrue = evaluate({ date: date1 }, { date: date2 })
    expect(dateObjectTrue).toEqual(true)

    const dateObjectFalse = evaluate({ date: date1 }, { date: date3 })
    expect(dateObjectFalse).toEqual(false)
  })

  it('should test equality between Map objects', () => {
    const map1 = new Map([
      ['a', 1],
      ['b', 2],
    ])
    const map2 = new Map([
      ['a', 1],
      ['b', 2],
    ])
    expect(evaluate(map1, map2)).toEqual(true)

    const emptyMap1 = new Map()
    const emptyMap2 = new Map()
    expect(evaluate(emptyMap1, emptyMap2)).toEqual(true)

    const mapSmall = new Map([['a', 1]])
    const mapLarge = new Map([
      ['a', 1],
      ['b', 2],
    ])
    expect(evaluate(mapSmall, mapLarge)).toEqual(false)

    const mapA = new Map([
      ['a', 1],
      ['b', 2],
    ])
    const mapC = new Map([
      ['a', 1],
      ['c', 2],
    ])
    expect(evaluate(mapA, mapC)).toEqual(false)

    const mapVal1 = new Map([
      ['a', 1],
      ['b', 2],
    ])
    const mapVal2 = new Map([
      ['a', 1],
      ['b', 3],
    ])
    expect(evaluate(mapVal1, mapVal2)).toEqual(false)
  })

  it('should test equality between Set objects', () => {
    const set1 = new Set([1, 2, 3])
    const set2 = new Set([1, 2, 3])
    expect(evaluate(set1, set2)).toEqual(true)

    const emptySet1 = new Set()
    const emptySet2 = new Set()
    expect(evaluate(emptySet1, emptySet2)).toEqual(true)

    const setSmall = new Set([1, 2])
    const setLarge = new Set([1, 2, 3])
    expect(evaluate(setSmall, setLarge)).toEqual(false)

    const setA = new Set([1, 2, 3])
    const setB = new Set([1, 2, 4])
    expect(evaluate(setA, setB)).toEqual(false)
  })

  it('should treat distinct non-plain objects with no own enumerable keys as not equal', () => {
    // Simulates Temporal.Duration, RegExp, or any class that exposes state only
    // through getters. Object.keys() returns [] for these, so without this guard
    // the key-iteration loop would vacuously succeed and return true.
    class Duration {
      #ms: number
      constructor(ms: number) {
        this.#ms = ms
      }
      get milliseconds() {
        return this.#ms
      }
    }

    const d1 = new Duration(1000)
    const d2 = new Duration(2000)
    const d3 = new Duration(1000)
    const dSame = d1

    expect(evaluate(d1, dSame)).toEqual(true) // same reference
    expect(evaluate(d1, d2)).toEqual(false) // different instances, different state
    expect(evaluate(d1, d3)).toEqual(false) // different instances, same state — still false
  })

  it('should still treat two plain empty objects as equal', () => {
    expect(evaluate({}, {})).toEqual(true)
    expect(evaluate({ a: {} }, { a: {} })).toEqual(true)
  })

  it('should treat a non-plain object against a plain empty object as not equal', () => {
    class Empty {}
    expect(evaluate(new Empty(), {})).toEqual(false)
    expect(evaluate({}, new Empty())).toEqual(false)
  })
})

describe('concatenatePaths', () => {
  it('should concatenate two object accessors with dot', () => {
    expect(concatenatePaths('user', 'name')).toBe('user.name')
  })

  it('should join array accessor and object path directly', () => {
    expect(concatenatePaths('users', '[0]')).toBe('users[0]')
  })

  it('should join object accessor after array accessor with dot', () => {
    expect(concatenatePaths('users[0]', 'name')).toBe('users[0].name')
  })

  it('should append array accessor after array accessor directly', () => {
    expect(concatenatePaths('users[0]', '[1]')).toBe('users[0][1]')
  })

  it('should join object accessor after object accessor with dot', () => {
    expect(concatenatePaths('profile', 'settings.theme')).toBe(
      'profile.settings.theme',
    )
    expect(concatenatePaths('settings.theme', 'profile')).toBe(
      'settings.theme.profile',
    )
  })

  it('should handle empty paths', () => {
    expect(concatenatePaths('', 'name')).toBe('name')
    expect(concatenatePaths('user', '')).toBe('user')
    expect(concatenatePaths('', '')).toBe('')
  })

  it('should handle complex nesting with array and object accessors', () => {
    expect(concatenatePaths('data[0].items[2]', 'value')).toBe(
      'data[0].items[2].value',
    )
    expect(concatenatePaths('data', '[1].value')).toBe('data[1].value')
  })

  it('should not duplicate dots if the second path starts with one', () => {
    expect(concatenatePaths('foo', '.bar')).toBe('foo.bar')
  })
})

describe('createFieldMap', () => {
  it('should return an empty object when given an empty object', () => {
    const result = createFieldMap({})
    expect(result).toEqual({})
    expectTypeOf(result).toEqualTypeOf<{}>()
  })

  it('should map each key to its own name as a string', () => {
    const input = { a: 1, b: 2 }
    const result = createFieldMap(input)
    expect(result).toEqual({ a: 'a', b: 'b' })
    expectTypeOf(result).toEqualTypeOf<{ a: 'a'; b: 'b' }>()
  })

  it('should handle keys with special characters or numbers', () => {
    const input = { '1key': 42, 'space key': 'x' }
    const result = createFieldMap(input)
    expect(result).toEqual({ '1key': '1key', 'space key': 'space key' })
    expectTypeOf(result).toEqualTypeOf<{
      '1key': '1key'
      'space key': 'space key'
    }>()
  })

  it('should not mutate the input object', () => {
    const input = { a: 1 }
    const copy = { ...input }
    createFieldMap(input)
    expect(input).toEqual(copy)
  })
})

describe('mergeOpts', () => {
  type SomeOpts = {
    foo?: string
    bar?: boolean
  }

  it('should return the overrides if original object is undefined', () => {
    expect(mergeOpts<SomeOpts>(undefined, { foo: 'test' })).toEqual({
      foo: 'test',
    })
    expect(mergeOpts<SomeOpts>(null, { foo: 'test' })).toEqual({ foo: 'test' })
  })

  it('should preserve properties that were not overwritten', () => {
    const original: SomeOpts = {
      foo: 'test',
    }
    expect(mergeOpts(original, { bar: true })).toEqual({
      foo: 'test',
      bar: true,
    })
    expect(mergeOpts(original, {})).toEqual({ foo: 'test' })
  })
})

describe('uuid', () => {
  it('should return a string', () => {
    const id = uuid()
    expect(typeof id).toBe('string')
  })

  it('should match UUID v4 format', () => {
    const id = uuid()
    const uuidV4Regex =
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/
    expect(id).toMatch(uuidV4Regex)
  })

  it('should generate different values on multiple calls', () => {
    const ids = new Set(Array.from({ length: 100 }, () => uuid()))
    expect(ids.size).toBe(100)
  })

  it('should always produce 36 characters', () => {
    const id = uuid()
    expect(id.length).toBe(36)
  })

  it('should set correct version (4) and variant bits', () => {
    const id = uuid()
    const parts = id.split('-')
    expect(parts[2]?.[0]).toBe('4')
    expect(['8', '9', 'a', 'b']).toContain(parts[3]?.[0])
  })
})
