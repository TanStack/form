import { describe, expectTypeOf, it } from 'vitest'
import type {
  DeepKeys,
  DeepKeysOfType,
  DeepRecord,
  DeepValue,
  FieldsMap,
} from '../src/index'

/**
 * Properly recognizes that `0` is not an object and should not have subkeys
 */
type TupleSupport = { topUsers: [User, 0, User] }
expectTypeOf(0 as never as DeepKeys<TupleSupport>).toEqualTypeOf<
  | 'topUsers'
  | 'topUsers[0]'
  | 'topUsers[0].name'
  | 'topUsers[0].id'
  | 'topUsers[0].age'
  | 'topUsers[1]'
  | 'topUsers[2]'
  | 'topUsers[2].name'
  | 'topUsers[2].id'
  | 'topUsers[2].age'
>()
expectTypeOf(0 as never as DeepKeysOfType<TupleSupport, number>).toEqualTypeOf<
  'topUsers[0].age' | 'topUsers[1]' | 'topUsers[2].age'
>()
expectTypeOf(0 as never as DeepKeysOfType<TupleSupport, string>).toEqualTypeOf<
  'topUsers[0].name' | 'topUsers[0].id' | 'topUsers[2].name' | 'topUsers[2].id'
>()
expectTypeOf(0 as never as DeepKeysOfType<TupleSupport, User>).toEqualTypeOf<
  'topUsers[0]' | 'topUsers[2]'
>()
expectTypeOf(
  0 as never as DeepKeysOfType<TupleSupport, Date>,
).toEqualTypeOf<never>()

/**
 * Properly recognizes that a normal number index won't cut it and should be `[number]` prefixed instead
 */
type ArraySupport = { users: User[] }
expectTypeOf(0 as never as DeepKeys<ArraySupport>).toEqualTypeOf<
  | 'users'
  | `users[${number}]`
  | `users[${number}].name`
  | `users[${number}].id`
  | `users[${number}].age`
>()
expectTypeOf(
  0 as never as DeepKeysOfType<ArraySupport, number>,
).toEqualTypeOf<`users[${number}].age`>()
expectTypeOf(0 as never as DeepKeysOfType<ArraySupport, string>).toEqualTypeOf<
  `users[${number}].name` | `users[${number}].id`
>()
expectTypeOf(
  0 as never as DeepKeysOfType<ArraySupport, User>,
).toEqualTypeOf<`users[${number}]`>()
expectTypeOf(
  0 as never as DeepKeysOfType<ArraySupport, Date>,
).toEqualTypeOf<never>()

/**
 * Properly handles deep object nesting like so:
 */
type NestedSupport = { meta: { mainUser: User } }
expectTypeOf(0 as never as DeepKeys<NestedSupport>).toEqualTypeOf<
  | 'meta'
  | 'meta.mainUser'
  | 'meta.mainUser.name'
  | 'meta.mainUser.id'
  | 'meta.mainUser.age'
>()
expectTypeOf(
  0 as never as DeepKeysOfType<NestedSupport, number>,
).toEqualTypeOf<`meta.mainUser.age`>()
expectTypeOf(0 as never as DeepKeysOfType<NestedSupport, string>).toEqualTypeOf<
  `meta.mainUser.name` | `meta.mainUser.id`
>()
expectTypeOf(
  0 as never as DeepKeysOfType<NestedSupport, User>,
).toEqualTypeOf<`meta.mainUser`>()
expectTypeOf(
  0 as never as DeepKeysOfType<NestedSupport, Date>,
).toEqualTypeOf<never>()

/**
 * Properly handles deep partial object nesting like so:
 */
type NestedPartialSupport = { meta?: { mainUser?: User } }
expectTypeOf(0 as never as DeepKeys<NestedPartialSupport>).toEqualTypeOf<
  | 'meta'
  | 'meta.mainUser'
  | 'meta.mainUser.name'
  | 'meta.mainUser.id'
  | 'meta.mainUser.age'
>()
expectTypeOf(
  0 as never as DeepKeysOfType<NestedPartialSupport, number>,
).toEqualTypeOf<never>()
expectTypeOf(
  0 as never as DeepKeysOfType<NestedPartialSupport, number | undefined>,
).toEqualTypeOf<'meta.mainUser.age'>()

/**
 * Properly handles `object` edgecase nesting like so:
 */
type ObjectNestedEdgecase = { meta: { mainUser: object } }
expectTypeOf(0 as never as DeepKeys<ObjectNestedEdgecase>).toEqualTypeOf(
  0 as never as 'meta' | 'meta.mainUser' | `meta.mainUser.${string}`,
)
expectTypeOf(
  0 as never as DeepKeysOfType<ObjectNestedEdgecase, object>,
).toEqualTypeOf<'meta' | 'meta.mainUser'>()

/**
 * Properly handles `object` edgecase like so:
 */
type ObjectEdgecase = DeepKeys<object>
expectTypeOf(0 as never as ObjectEdgecase).toEqualTypeOf<string>()

/**
 * Properly handles `object` edgecase nesting like so:
 */
type UnknownNestedEdgecase = { meta: { mainUser: unknown } }
expectTypeOf(
  0 as never as 'meta' | 'meta.mainUser' | `meta.mainUser.${string}`,
).toEqualTypeOf(0 as never as DeepKeys<UnknownNestedEdgecase>)
expectTypeOf(
  0 as never as DeepKeysOfType<UnknownNestedEdgecase, object>,
).toEqualTypeOf<'meta'>()

/**
 * Properly handles discriminated unions like so:
 */
type DiscriminatedUnion = { name: string } & (
  | { variant: 'foo' }
  | { variant: 'bar'; baz: boolean }
)
expectTypeOf(0 as never as DeepKeys<DiscriminatedUnion>).toEqualTypeOf<
  'name' | 'variant' | 'baz'
>()
expectTypeOf(
  0 as never as DeepKeysOfType<DiscriminatedUnion, string>,
).toEqualTypeOf<'name' | 'variant'>()
expectTypeOf(
  0 as never as DeepKeysOfType<DiscriminatedUnion, boolean>,
).toEqualTypeOf<'baz'>()

type DiscriminatedUnionValueShared = DeepValue<DiscriminatedUnion, 'variant'>
expectTypeOf(0 as never as DiscriminatedUnionValueShared).toEqualTypeOf<
  'foo' | 'bar'
>()
type DiscriminatedUnionValueFixed = DeepValue<DiscriminatedUnion, 'baz'>
expectTypeOf(
  0 as never as DiscriminatedUnionValueFixed,
).toEqualTypeOf<boolean>()

/**
 * Properly handles `unknown` edgecase like so:
 */
type UnknownEdgecase = DeepKeys<unknown>
expectTypeOf(0 as never as UnknownEdgecase).toEqualTypeOf<string>()
expectTypeOf(
  0 as never as DeepKeysOfType<unknown, unknown>,
).toEqualTypeOf<string>()
expectTypeOf(
  0 as never as DeepKeysOfType<unknown, object>,
).toEqualTypeOf<never>()

type NestedKeysExample = DeepValue<
  { meta: { mainUser: User } },
  'meta.mainUser.age'
>
expectTypeOf(0 as never as NestedKeysExample).toEqualTypeOf<number>()

type NestedNullableObjectCase = {
  null: { mainUser: 'name' } | null
  undefined: { mainUser: 'name' } | undefined
  optional?: { mainUser: 'name' }
  mixed: { mainUser: 'name' } | null | undefined
}

type NestedNullableObjectCaseNull = DeepValue<
  NestedNullableObjectCase,
  'null.mainUser'
>
expectTypeOf(0 as never as NestedNullableObjectCaseNull).toEqualTypeOf<
  'name' | null
>()
type NestedNullableObjectCaseUndefined = DeepValue<
  NestedNullableObjectCase,
  'undefined.mainUser'
>
expectTypeOf(0 as never as NestedNullableObjectCaseUndefined).toEqualTypeOf<
  'name' | undefined
>()
type NestedNullableObjectCaseOptional = DeepValue<
  NestedNullableObjectCase,
  'undefined.mainUser'
>
expectTypeOf(0 as never as NestedNullableObjectCaseOptional).toEqualTypeOf<
  'name' | undefined
>()
type NestedNullableObjectCaseMixed = DeepValue<
  NestedNullableObjectCase,
  'mixed.mainUser'
>
expectTypeOf(0 as never as 'name' | null | undefined).toEqualTypeOf(
  0 as never as NestedNullableObjectCaseMixed,
)

type DoubleNestedNullableObjectCase = {
  mixed?: { mainUser: { name: 'name' } } | null | undefined
}
type DoubleNestedNullableObjectA = DeepValue<
  DoubleNestedNullableObjectCase,
  'mixed.mainUser'
>
expectTypeOf(0 as never as { name: 'name' } | null | undefined).toEqualTypeOf(
  0 as never as DoubleNestedNullableObjectA,
)
type DoubleNestedNullableObjectB = DeepValue<
  DoubleNestedNullableObjectCase,
  'mixed.mainUser.name'
>
expectTypeOf(0 as never as DoubleNestedNullableObjectB).toEqualTypeOf<
  'name' | null | undefined
>()

type NestedObjectUnionCase = {
  normal:
    | { a: User }
    | { a: string }
    | { b: string }
    | { c: { user: User } | { user: number } }
}
type NestedObjectUnionA = DeepValue<NestedObjectUnionCase, 'normal.a.age'>
expectTypeOf(0 as never as NestedObjectUnionA).toEqualTypeOf<number>()
type NestedObjectUnionB = DeepValue<NestedObjectUnionCase, 'normal.b'>
expectTypeOf(0 as never as NestedObjectUnionB).toEqualTypeOf<string>()
type NestedObjectUnionC = DeepValue<NestedObjectUnionCase, 'normal.c.user.id'>
expectTypeOf(0 as never as NestedObjectUnionC).toEqualTypeOf<string>()

type NestedNullableObjectUnionCase = {
  nullable:
    | { a?: number; b?: { c: boolean } | null }
    | { b?: { c: string; e: number } }
}
type NestedNullableObjectUnionA = DeepValue<
  NestedNullableObjectUnionCase,
  'nullable.a'
>
expectTypeOf(0 as never as NestedNullableObjectUnionA).toEqualTypeOf<
  number | undefined
>()
type NestedNullableObjectUnionB = DeepValue<
  NestedNullableObjectUnionCase,
  'nullable.b.c'
>
expectTypeOf(0 as never as string | boolean | null | undefined).toEqualTypeOf(
  0 as never as NestedNullableObjectUnionB,
)
type NestedNullableObjectUnionC = DeepValue<
  NestedNullableObjectUnionCase,
  'nullable.b.e'
>
expectTypeOf(0 as never as NestedNullableObjectUnionC).toEqualTypeOf<
  number | undefined
>()

type NestedArrayExample = DeepValue<{ users: User[] }, 'users[0].age'>
expectTypeOf(0 as never as NestedArrayExample).toEqualTypeOf<number>()

type NestedLooseArrayExample = DeepValue<
  { users: User[] },
  `users[${number}].age`
>
expectTypeOf(0 as never as NestedLooseArrayExample).toEqualTypeOf<number>()

type NestedArrayUnionExample = DeepValue<
  { users: string | User[] },
  'users[0].age'
>
expectTypeOf(0 as never as NestedArrayUnionExample).toEqualTypeOf<number>()

type NestedTupleExample = DeepValue<
  { topUsers: [User, 0, User] },
  'topUsers[0].age'
>
expectTypeOf(0 as never as NestedTupleExample).toEqualTypeOf<number>()

type NestedTupleBroadExample = DeepValue<
  { topUsers: User[] },
  `topUsers[${number}].age`
>
expectTypeOf(0 as never as NestedTupleBroadExample).toEqualTypeOf<number>()

type DeeplyNestedTupleBroadExample = DeepValue<
  { nested: { topUsers: User[] } },
  `nested.topUsers[${number}].age`
>
expectTypeOf(
  0 as never as DeeplyNestedTupleBroadExample,
).toEqualTypeOf<number>()

type SimpleArrayExample = DeepValue<User[], `[${number}]`>
expectTypeOf(0 as never as SimpleArrayExample).toEqualTypeOf<User>()

type SimpleNestedArrayExample = DeepValue<User[], `[${number}].age`>
expectTypeOf(0 as never as SimpleNestedArrayExample).toEqualTypeOf<number>()

type NestedTupleItemExample = DeepValue<
  { topUsers: [User, 0, User] },
  'topUsers[1]'
>
expectTypeOf(0 as never as NestedTupleItemExample).toEqualTypeOf<0>()

type ArrayExample = DeepValue<[1, 2, 3], '[1]'>
expectTypeOf(0 as never as ArrayExample).toEqualTypeOf<2>()

type NonNestedObjExample = DeepValue<{ a: 1 }, 'a'>
expectTypeOf(0 as never as NonNestedObjExample).toEqualTypeOf<1>()

interface User {
  name: string
  id: string
  age: number
}

type FormDefinition = {
  nested: {
    people: User[]
  }
}

type FormDefinitionValue = DeepValue<
  FormDefinition,
  `nested.people[${number}].name`
>

expectTypeOf(0 as never as FormDefinitionValue).toEqualTypeOf<string>()

type DoubleDeepArray = DeepValue<
  {
    people: {
      parents: {
        name: string
        age: number
      }[]
    }[]
  },
  `people[${0}].parents[${0}].name`
>

expectTypeOf(0 as never as DoubleDeepArray).toEqualTypeOf<string>()

// Deepness is infinite error check
type Cart = {
  id: number
  product: {
    id: string
    description?: string
    price_internet?: number
    price_dealer_region?: number
    price_dealer?: number
    stock:
      | {
          id: string
          quantity: number
          isChecked: boolean
        }[]
      | null
  }
  quantity: number
  isChecked: boolean
}[]

type Payment_types = {
  id: string
  title: string
  name: string
}[]

type Shipping_methods = {
  id: string
  title: string
  name: string
}[]

type Userr = {
  id: string
  first_name: string | null
  email: string | null
  avatar:
    | string
    | ({
        url?: string
      } & {
        id: string
        storage: string
        filename_disk: string | null
        filename_original: string | null
        filename_download: string | null
        filename_preview: string | null
        filename_thumbnail: string | null
        filename_medium: string | null
        filename_large: string | null
        filename_huge: string | null
        filename_icon: string | null
        filename_icon_large: string | null
        focal_point_y: number | null
      })
    | null
  // Reference Cart, Payment_types, Shipping_methods
  cart: Cart | null
  payment_types: Payment_types | null
  shipping_methods: Shipping_methods | null
}

type UserKeys = DeepValue<Userr, DeepKeys<Userr>>

type ObjectWithAny = {
  a: any
  b: number
  obj: {
    c: any
    d: number
  }
}

expectTypeOf(0 as never as DeepKeys<ObjectWithAny>).toEqualTypeOf<
  'a' | 'b' | 'obj' | `a.${string}` | 'obj.c' | `obj.c.${string}` | 'obj.d'
>()
// since any can also be number, It's okay to be included
expectTypeOf(0 as never as DeepKeysOfType<ObjectWithAny, number>).toEqualTypeOf<
  'a' | 'b' | 'obj.c' | 'obj.d'
>()
expectTypeOf(0 as never as DeepKeysOfType<ObjectWithAny, string>).toEqualTypeOf<
  'a' | 'obj.c'
>()
type AnyObjectExample = DeepValue<ObjectWithAny, 'a'>
expectTypeOf(0 as never as AnyObjectExample).toEqualTypeOf<any>()
type AnyObjectExample2 = DeepValue<ObjectWithAny, 'b'>
expectTypeOf(0 as never as AnyObjectExample2).toEqualTypeOf<number>()
type AnyObjectExample3 = DeepValue<ObjectWithAny, 'obj'>
expectTypeOf(0 as never as AnyObjectExample3).toEqualTypeOf<{
  c: any
  d: number
}>
type AnyObjectExample4 = DeepValue<ObjectWithAny, 'obj.c'>
expectTypeOf(0 as never as AnyObjectExample4).toEqualTypeOf<any>()
type AnyObjectExample5 = DeepValue<ObjectWithAny, 'obj.d'>
expectTypeOf(0 as never as AnyObjectExample5).toEqualTypeOf<number>()

describe('FieldsMap', () => {
  it('should map to all available types', () => {
    type FormData = {
      user: {
        name: string
        accounts: {
          provider: string
          id: number
        }[]
      }
      metadata: {
        created: string
        tags: string[]
      }
      matrix: { values: number[][] }[]
    }

    type FieldGroup = {
      stringField1: string
      stringField2: string
      stringArray: string[]
      numberField: number
    }

    type Result = FieldsMap<FormData, FieldGroup>

    expectTypeOf<Result>().toEqualTypeOf<{
      stringField1:
        | 'user.name'
        | `user.accounts[${number}].provider`
        | 'metadata.created'
        | `metadata.tags[${number}]`
      stringField2:
        | 'user.name'
        | `user.accounts[${number}].provider`
        | 'metadata.created'
        | `metadata.tags[${number}]`
      stringArray: 'metadata.tags'
      numberField:
        | `user.accounts[${number}].id`
        | `matrix[${number}].values[${number}][${number}]`
    }>()
  })

  it('should return never if no path matches the target type', () => {
    type FormData = {
      id: string
    }

    type FieldGroup = {
      shouldNotExist: number
    }

    type Result = FieldsMap<FormData, FieldGroup>

    expectTypeOf<Result>().toEqualTypeOf<{
      shouldNotExist: never
    }>()
  })

  it('should return nevr for non-indexable types', () => {
    type TopLevelArray = FieldsMap<FormData, { foo: string }[]>
    type TopLevelObject = FieldsMap<FormData, Record<string, { foo: string }>>

    expectTypeOf<TopLevelArray>().toBeNever()
    expectTypeOf<TopLevelObject>().toBeNever()
  })
})

describe('recursive types', () => {
  it('should handle recursive discriminated unions without TS2589', () => {
    type Expression =
      | { value: string }
      | { and: Expression[] }
      | { not: Expression }

    type FormValues = {
      title: string
      expression: Expression
    }

    expectTypeOf<DeepKeys<FormValues>>().toEqualTypeOf<
      | 'title'
      | 'expression'
      | 'expression.value'
      | 'expression.and'
      | `expression.and[${number}]`
      | `expression.and[${number}].${string}`
      | 'expression.not'
      | `expression.not.${string}`
    >()

    expectTypeOf<DeepValue<FormValues, 'title'>>().toEqualTypeOf<string>()
    expectTypeOf<
      DeepValue<FormValues, 'expression'>
    >().toEqualTypeOf<Expression>()
    expectTypeOf<
      DeepValue<FormValues, 'expression.value'>
    >().toEqualTypeOf<string>()
    expectTypeOf<DeepValue<FormValues, 'expression.and'>>().toEqualTypeOf<
      Expression[]
    >()
    expectTypeOf<
      DeepValue<FormValues, 'expression.and[0]'>
    >().toEqualTypeOf<Expression>()
    expectTypeOf<
      DeepValue<FormValues, 'expression.and[0].value'>
    >().toEqualTypeOf<unknown>()
    expectTypeOf<
      DeepValue<FormValues, 'expression.and[0].and[1].value'>
    >().toEqualTypeOf<unknown>()
    expectTypeOf<
      DeepValue<FormValues, 'expression.not'>
    >().toEqualTypeOf<Expression>()
    expectTypeOf<
      DeepValue<FormValues, 'expression.not.value'>
    >().toEqualTypeOf<unknown>()
    expectTypeOf<
      DeepValue<FormValues, 'expression.not.not.value'>
    >().toEqualTypeOf<unknown>()
    expectTypeOf<
      DeepValue<FormValues, 'expression.invalid'>
    >().toEqualTypeOf<never>()
    expectTypeOf<DeepValue<FormValues, 'nonexistent'>>().toEqualTypeOf<never>()

    // DeepRecord must preserve exact types without widening to unknown
    expectTypeOf<DeepRecord<FormValues>['title']>().toEqualTypeOf<string>()
    expectTypeOf<
      DeepRecord<FormValues>['expression.value']
    >().toEqualTypeOf<string>()
    expectTypeOf<
      DeepRecord<FormValues>['expression.not']
    >().toEqualTypeOf<Expression>()
    expectTypeOf<
      DeepRecord<FormValues>['expression.not.value']
    >().toEqualTypeOf<unknown>()

    expectTypeOf<DeepKeysOfType<FormValues, string>>().toEqualTypeOf<
      'title' | 'expression.value'
    >()
    expectTypeOf<
      DeepKeysOfType<FormValues, any[]>
    >().toEqualTypeOf<'expression.and'>()
  })

  it('should handle directly self-recursive tree types', () => {
    interface TreeNode {
      id: string
      label: string
      children: TreeNode[]
    }

    type TreeForm = {
      name: string
      root: TreeNode
    }

    expectTypeOf<DeepKeys<TreeForm>>().toEqualTypeOf<
      | 'name'
      | 'root'
      | 'root.id'
      | 'root.label'
      | 'root.children'
      | `root.children[${number}]`
      | `root.children[${number}].${string}`
    >()

    expectTypeOf<DeepValue<TreeForm, 'name'>>().toEqualTypeOf<string>()
    expectTypeOf<DeepValue<TreeForm, 'root'>>().toEqualTypeOf<TreeNode>()
    expectTypeOf<DeepValue<TreeForm, 'root.id'>>().toEqualTypeOf<string>()
    expectTypeOf<DeepValue<TreeForm, 'root.children'>>().toEqualTypeOf<
      TreeNode[]
    >()
    expectTypeOf<
      DeepValue<TreeForm, 'root.children[0]'>
    >().toEqualTypeOf<TreeNode>()
    expectTypeOf<
      DeepValue<TreeForm, 'root.children[0].id'>
    >().toEqualTypeOf<unknown>()
    expectTypeOf<
      DeepValue<TreeForm, 'root.children[0].children[1].label'>
    >().toEqualTypeOf<unknown>()
    expectTypeOf<DeepValue<TreeForm, 'root.invalid'>>().toEqualTypeOf<never>()
    expectTypeOf<DeepKeysOfType<TreeForm, string>>().toEqualTypeOf<
      'name' | 'root.id' | 'root.label'
    >()
    expectTypeOf<
      DeepKeysOfType<TreeForm, any[]>
    >().toEqualTypeOf<'root.children'>()
  })

  it('should handle recursive JSON types with both arrays and records', () => {
    type Json =
      | string
      | number
      | boolean
      | null
      | Json[]
      | { [key: string]: Json }

    type JsonForm = {
      title: string
      payload: Json
    }

    expectTypeOf<DeepValue<JsonForm, 'title'>>().toEqualTypeOf<string>()
    expectTypeOf<DeepValue<JsonForm, 'payload'>>().toEqualTypeOf<Json>()
    expectTypeOf<DeepValue<JsonForm, 'payload.foo'>>().toEqualTypeOf<Json>()
    expectTypeOf<DeepValue<JsonForm, 'payload.foo.bar'>>().toEqualTypeOf<Json>()
    expectTypeOf<DeepValue<JsonForm, 'payload[0]'>>().toEqualTypeOf<Json>()
    expectTypeOf<
      DeepValue<JsonForm, 'payload[0].foo'>
    >().toEqualTypeOf<unknown>()
    expectTypeOf<
      DeepValue<JsonForm, 'payload[0][1]'>
    >().toEqualTypeOf<unknown>()
    expectTypeOf<
      DeepValue<JsonForm, 'payload[0][1].bar'>
    >().toEqualTypeOf<unknown>()
    expectTypeOf<DeepValue<JsonForm, 'other'>>().toEqualTypeOf<never>()
  })

  it('should handle mutually recursive types', () => {
    type NodeA = {
      a: string
      b?: NodeB
    }
    type NodeB = {
      b: number
      a?: NodeA
    }
    type MutualForm = {
      title: string
      root: NodeA
    }

    expectTypeOf<DeepKeys<MutualForm>>().toEqualTypeOf<
      | 'title'
      | 'root'
      | 'root.a'
      | 'root.b'
      | 'root.b.b'
      | 'root.b.a'
      | `root.b.a.${string}`
    >()

    expectTypeOf<DeepValue<MutualForm, 'title'>>().toEqualTypeOf<string>()
    expectTypeOf<DeepValue<MutualForm, 'root.a'>>().toEqualTypeOf<string>()
    expectTypeOf<DeepValue<MutualForm, 'root.b'>>().toEqualTypeOf<
      NodeB | undefined
    >()
    expectTypeOf<DeepValue<MutualForm, 'root.b.b'>>().toEqualTypeOf<
      number | undefined
    >()
    expectTypeOf<DeepValue<MutualForm, 'root.b.a'>>().toEqualTypeOf<
      NodeA | undefined
    >()
    expectTypeOf<DeepValue<MutualForm, 'root.b.a.a'>>().toEqualTypeOf<unknown>()
  })

  it('should handle recursive arrays and tuples', () => {
    type NestedArray = (string | NestedArray)[]
    type RecTuple = [string, RecTuple?]

    expectTypeOf<
      DeepValue<{ arr: NestedArray }, 'arr'>
    >().toEqualTypeOf<NestedArray>()
    expectTypeOf<DeepValue<{ arr: NestedArray }, 'arr[0]'>>().toEqualTypeOf<
      string | NestedArray
    >()
    expectTypeOf<DeepValue<{ arr: NestedArray }, 'arr[0][1]'>>().toEqualTypeOf<
      string | NestedArray
    >()
    expectTypeOf<
      DeepValue<{ arr: NestedArray }, 'arr[0][1][2]'>
    >().toEqualTypeOf<unknown>()
    expectTypeOf<
      DeepValue<{ arr: NestedArray }, 'arr[0].invalid'>
    >().toEqualTypeOf<never>()

    expectTypeOf<DeepValue<{ t: RecTuple }, 't[0]'>>().toEqualTypeOf<string>()
    expectTypeOf<DeepValue<{ t: RecTuple }, 't[1]'>>().toEqualTypeOf<
      RecTuple | undefined
    >()
    expectTypeOf<
      DeepValue<{ t: RecTuple }, 't[1][0]'>
    >().toEqualTypeOf<unknown>()
    expectTypeOf<
      DeepValue<{ t: RecTuple }, 't[1].invalid'>
    >().toEqualTypeOf<never>()
  })

  it('should handle polymorphic generic recursion via depth limit', () => {
    type Box<T> = {
      value: T
      next?: Box<T[]>
    }
    type BoxForm = {
      title: string
      box: Box<string>
    }

    expectTypeOf<DeepValue<BoxForm, 'title'>>().toEqualTypeOf<string>()
    expectTypeOf<DeepValue<BoxForm, 'box.value'>>().toEqualTypeOf<string>()
    expectTypeOf<DeepValue<BoxForm, 'box.next.value'>>().toEqualTypeOf<
      string[] | undefined
    >()
    expectTypeOf<
      DeepValue<
        BoxForm,
        'box.next.next.next.next.next.next.next.next.next.next.next.next.value'
      >
    >().toEqualTypeOf<unknown>()
  })

  it('should not falsely trigger cycle detection on non-recursive types', () => {
    type OptionalSimilar = {
      a?: string
      b?: { a: string; c: number }
    }
    expectTypeOf<DeepKeys<OptionalSimilar>>().toEqualTypeOf<
      'a' | 'b' | 'b.a' | 'b.c'
    >()

    type AnySimilar = {
      x: any
      y?: { x: string; z: number }
    }
    expectTypeOf<DeepKeys<AnySimilar>>().toEqualTypeOf<
      'x' | `x.${string}` | 'y' | 'y.x' | 'y.z'
    >()

    type Address = { street: string; city: string }
    type SiblingReuse = { billing: Address; shipping: Address }
    expectTypeOf<DeepKeys<SiblingReuse>>().toEqualTypeOf<
      | 'billing'
      | 'billing.street'
      | 'billing.city'
      | 'shipping'
      | 'shipping.street'
      | 'shipping.city'
    >()

    type DeepNonRecursive = {
      l1: {
        l2: {
          l3: {
            l4: {
              l5: {
                l6: {
                  l7: {
                    l8: {
                      l9: {
                        l10: string
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    }
    expectTypeOf<
      DeepValue<DeepNonRecursive, 'l1.l2.l3.l4.l5.l6.l7.l8.l9.l10'>
    >().toEqualTypeOf<string>()
  })
})
