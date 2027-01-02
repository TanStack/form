import type { VariableLengthArray } from './types.lib'
import type { BuiltInType } from './utils.public'

interface AnyDeepKeyAndValue<
  in out TKey extends string = string,
  in out TValue extends any = any,
> {
  key: TKey
  value: TValue
}

type ObjectPart<T> = T extends object
  ? T extends ReadonlyArray<any>
    ? never
    : T
  : never

type ArrayPart<T> = T extends ReadonlyArray<any> ? T : never

type NullishPart<T> = Extract<T, null | undefined>

type UndefinedIfNullish<T> = [NullishPart<T>] extends [never]
  ? never
  : undefined

type ValueForKey<T, TKey extends string | number> = T extends any
  ? TKey extends keyof T
    ? T[TKey]
    : never
  : never

type ValueForKeyOrUndefined<T, TKey extends string | number> = T extends any
  ? TKey extends keyof T
    ? T[TKey]
    : undefined
  : never

type ArrayAccessor<TParent extends AnyDeepKeyAndValue> =
  `${TParent['key'] extends never ? '' : TParent['key']}[${number}]`

interface ArrayDeepKeyAndValue<
  in out TParent extends AnyDeepKeyAndValue,
  in out T extends ReadonlyArray<any>,
> extends AnyDeepKeyAndValue {
  key: ArrayAccessor<TParent>
  value: T[number] | UndefinedIfNullish<TParent['value']>
}

type DeepKeyAndValueArray<
  TParent extends AnyDeepKeyAndValue,
  T extends ReadonlyArray<any>,
  TAcc,
  TParents extends AnyDeepKeyAndValue,
> = DeepKeysAndValuesImpl<
  NonNullable<T[number]>,
  ArrayDeepKeyAndValue<TParent, T>,
  TAcc | ArrayDeepKeyAndValue<TParent, T>,
  TParents
>

type TupleAccessor<
  TParent extends AnyDeepKeyAndValue,
  TKey extends string,
> = `${TParent['key'] extends never ? '' : TParent['key']}[${TKey}]`

interface TupleDeepKeyAndValue<
  in out TParent extends AnyDeepKeyAndValue,
  in out T,
  in out TKey extends AllTupleKeys<T>,
> extends AnyDeepKeyAndValue {
  key: TupleAccessor<TParent, TKey>
  value: T[TKey] | UndefinedIfNullish<TParent['value']>
}

type AllTupleKeys<T> = T extends any ? keyof T & `${number}` : never

type DeepKeyAndValueTuple<
  TParent extends AnyDeepKeyAndValue,
  T extends ReadonlyArray<any>,
  TAcc,
  TParents extends AnyDeepKeyAndValue,
  TAllKeys extends AllTupleKeys<T> = AllTupleKeys<T>,
> = TAllKeys extends any
  ? DeepKeysAndValuesImpl<
      NonNullable<T[TAllKeys]>,
      TupleDeepKeyAndValue<TParent, T, TAllKeys>,
      TAcc | TupleDeepKeyAndValue<TParent, T, TAllKeys>,
      TParents
    >
  : never

type AllObjectKeys<T> = T extends any ? keyof T & (string | number) : never

type ObjectAccessor<
  TParent extends AnyDeepKeyAndValue,
  TKey extends string | number,
> = TParent['key'] extends never ? `${TKey}` : `${TParent['key']}.${TKey}`

type ObjectValue<
  TParent extends AnyDeepKeyAndValue,
  T,
  TKey extends AllObjectKeys<ObjectPart<T>>,
> = ValueForKeyOrUndefined<T, TKey> | UndefinedIfNullish<TParent['value']>

interface ObjectDeepKeyAndValue<
  in out TParent extends AnyDeepKeyAndValue,
  in out T,
  in out TKey extends AllObjectKeys<ObjectPart<T>>,
> extends AnyDeepKeyAndValue {
  key: ObjectAccessor<TParent, TKey>
  value: ObjectValue<TParent, T, TKey>
}

type DeepKeyAndValueObject<
  TParent extends AnyDeepKeyAndValue,
  T,
  TAcc,
  TParents extends AnyDeepKeyAndValue,
  TAllKeys extends AllObjectKeys<ObjectPart<T>> = AllObjectKeys<ObjectPart<T>>,
> = [TAllKeys] extends [never]
  ? TAcc | UnknownDeepKeyAndValue<TParent>
  : TAllKeys extends any
    ? DeepKeysAndValuesImpl<
        NonNullable<ValueForKey<T, TAllKeys>>,
        ObjectDeepKeyAndValue<TParent, T, TAllKeys>,
        TAcc | ObjectDeepKeyAndValue<TParent, T, TAllKeys>,
        TParents
      >
    : never

type UnknownAccessor<TParent extends AnyDeepKeyAndValue> =
  TParent['key'] extends never ? string : `${TParent['key']}.${string}`

interface UnknownDeepKeyAndValue<
  in out TParent extends AnyDeepKeyAndValue,
> extends AnyDeepKeyAndValue {
  key: UnknownAccessor<TParent>
  value: unknown
}

type IsSameType<T, U> =
  (<V>() => V extends T ? 1 : 2) extends <V>() => V extends U ? 1 : 2
    ? true
    : false

// Compare whole ancestor types; finite fields can be assignable to part of one.
type IsRepeatedType<T, TParents extends AnyDeepKeyAndValue> = true extends (
  TParents extends unknown
    ? IsSameType<Extract<T, TParents['value']>, TParents['value']>
    : never
)
  ? true
  : false

type ReachableObjectValueMap<
  T extends object,
  TParents extends AnyDeepKeyAndValue,
> = {
  [K in AllObjectKeys<T>]:
    T[K] | ReachableValues<T[K], TParents | AnyDeepKeyAndValue<string, T>>
}

type ReachableObjectValues<
  T extends object,
  TParents extends AnyDeepKeyAndValue,
> = [AllObjectKeys<T>] extends [never]
  ? unknown
  : ReachableObjectValueMap<T, TParents>[AllObjectKeys<T>]

type ReachableValues<
  T,
  TParents extends AnyDeepKeyAndValue = never,
> = unknown extends T
  ? unknown
  : T extends BuiltInType
    ? never
    : IsRepeatedType<T, TParents> extends true
      ? never
      : T extends ReadonlyArray<infer TItem>
        ? | TItem
          | ReachableValues<TItem, TParents | AnyDeepKeyAndValue<string, T>>
        : T extends object
          ? ReachableObjectValues<T, TParents>
          : never

type RecursiveObjectAccessor<TParent extends AnyDeepKeyAndValue, T> = [
  ObjectPart<T>,
] extends [never]
  ? never
  : UnknownAccessor<TParent>
type RecursiveArrayAccessor<TParent extends AnyDeepKeyAndValue, T> = [
  ArrayPart<T>,
] extends [never]
  ? never
  : `${ArrayAccessor<TParent>}${string}`

type RecursiveAccessor<TParent extends AnyDeepKeyAndValue, T> =
  RecursiveObjectAccessor<TParent, T> | RecursiveArrayAccessor<TParent, T>

interface RecursiveDeepKeyAndValue<
  in out TParent extends AnyDeepKeyAndValue,
  in out T,
> extends AnyDeepKeyAndValue {
  key: RecursiveAccessor<TParent, T>
  value: ReachableValues<T> | undefined
}

type DeepKeysAndValues<T> =
  DeepKeysAndValuesImpl<T> extends AnyDeepKeyAndValue
    ? DeepKeysAndValuesImpl<T>
    : never

type DeepKeysAndValuesImpl<
  T,
  TParent extends AnyDeepKeyAndValue = never,
  TAcc = never,
  TParents extends AnyDeepKeyAndValue = never,
> = [T] extends [never]
  ? TAcc
  : unknown extends T
    ? TAcc | UnknownDeepKeyAndValue<TParent>
    : // If omitted, DeepKeys has an excessive stack when comparing keyof. Likely because of trying to check
      // unknown or any, but I don't know for sure.
      unknown extends T
      ? T
      : [T] extends [BuiltInType]
        ? TAcc
        : IsRepeatedType<T, TParents> extends true
          ? TAcc | RecursiveDeepKeyAndValue<TParent, T>
          : [ArrayPart<T>] extends [never]
            ? [ObjectPart<T>] extends [never]
              ? TAcc
              : DeepKeyAndValueObject<
                  TParent,
                  T,
                  TAcc,
                  TParents | AnyDeepKeyAndValue<TParent['key'], T>
                >
            : number extends ArrayPart<T>['length']
              ? DeepKeyAndValueArray<
                  TParent,
                  ArrayPart<T>,
                  TAcc,
                  TParents | AnyDeepKeyAndValue<TParent['key'], T>
                >
              : DeepKeyAndValueTuple<
                  TParent,
                  ArrayPart<T>,
                  TAcc,
                  TParents | AnyDeepKeyAndValue<TParent['key'], T>
                >

// Distribute over paths first so MostSpecificKey
// doesn't compare every field with every other field.
// Basically assumes most fields have a very constrained name
// (since yknow, they type `name='foo'` once.)
type ValueMatchingAccessor<
  TValue extends AnyDeepKeyAndValue,
  TAccessor extends string,
> = TAccessor extends unknown
  ? TValue extends unknown
    ? TAccessor extends TValue['key']
      ? TValue
      : never
    : never
  : never

type MostSpecificKey<TValue extends AnyDeepKeyAndValue> = MostSpecificKeyImpl<
  TValue,
  TValue
>

type LongerPrefix<TPrefix extends string> =
  `${TPrefix}.${string}` | `${TPrefix}[${string}`

type HasLonger<TAll extends AnyDeepKeyAndValue, TName extends string> =
  Extract<TAll, { key: LongerPrefix<TName> }> extends never ? false : true

type MostSpecificKeyImpl<
  TValue extends AnyDeepKeyAndValue,
  TAll extends AnyDeepKeyAndValue,
> = TValue extends unknown
  ? HasLonger<TAll, TValue['key']> extends true
    ? never
    : TValue['value']
  : never

type DeepValueFromEntries<TValue, TAccessor extends string> = MostSpecificKey<
  ValueMatchingAccessor<DeepKeysAndValues<TValue>, TAccessor>
>

// Direct field names can use property lookup without scanning all field paths.
type DeepValueImpl<
  TValue,
  TAccessor extends string,
> = TAccessor extends keyof TValue
  ? TAccessor extends `${string}.${string}` | `${string}[${string}`
    ? DeepValueFromEntries<TValue, TAccessor>
    : TValue[TAccessor]
  : DeepValueFromEntries<TValue, TAccessor>

/**
 * Constructs a union of field paths, including parent fields and subfields.
 *
 * Object properties use dot notation. Array elements use bracket notation.
 * Array indices and record keys can vary. Tuples use their known indices.
 *
 * An `any` or `unknown` input resolves to `string`.
 *
 * @remarks
 * **Important:** The library exports this type to support its type declarations.
 * Use the form and field APIs instead of using this type directly.
 *
 * @typeParam T - Library-managed. Do not specify explicitly.
 */
export type DeepKeys<T> = unknown extends T
  ? string
  : DeepKeysAndValues<T>['key']

/**
 * Resolves the value type at a field path in `TValue`.
 *
 * The result includes `undefined` when a parent can be `null` or `undefined`,
 * or a property is absent from a union member.
 *
 * For `any` or `unknown`, the result preserves `TValue`.
 * Otherwise, a path outside {@link DeepKeys} resolves to `never`.
 *
 * @remarks
 * **Important:** The library exports this type to support its type declarations.
 * Use the form and field APIs instead of using this type directly.
 *
 * @typeParam TValue - Library-managed. Do not specify explicitly.
 * @typeParam TAccessor - Library-managed. Do not specify explicitly.
 */
export type DeepValue<TValue, TAccessor extends string> = unknown extends TValue
  ? TValue
  : // For some reason, this "unnecessary" check reduces instantiations.
    // Probably due to TS caching or the like? Fine by us!
    TAccessor extends DeepKeys<TValue>
    ? DeepValueImpl<TValue, TAccessor>
    : never

type DeepEntriesForMatching<TData> = unknown extends TData
  ? AnyDeepKeyAndValue<string, TData>
  : DeepKeysAndValues<TData>

type MatchingKey<
  TEntry extends AnyDeepKeyAndValue,
  TRead,
  TWrite,
> = TEntry extends unknown
  ? [TWrite] extends [TEntry['value']]
    ? [TEntry['value']] extends [TRead]
      ? TEntry['key']
      : never
    : never
  : never

/**
 * Selects field paths compatible with a component's read and write types.
 *
 * The component must be able to read every possible field value, and the
 * field must accept every value the component can write. A read-only
 * component has a write type of `never`.
 *
 * If `TBounds` is a union, both conditions must hold for the same member.
 *
 * @remarks
 * **Important:** The library exports this type to support its type declarations.
 * Use the form and field APIs instead of using this type directly.
 *
 * @typeParam TData - Library-managed. Do not specify explicitly.
 * @typeParam TBounds - Library-managed. Do not specify explicitly.
 */
export type DeepKeysMatching<
  TData,
  TBounds extends { read: unknown; write: unknown },
> =
  DeepEntriesForMatching<TData> extends infer TEntry extends AnyDeepKeyAndValue
    ? TBounds extends unknown
      ? MatchingKey<TEntry, TBounds['read'], TBounds['write']>
      : never
    : never

/**
 * Selects field paths whose values can be variable-length arrays.
 *
 * Mutable and readonly arrays match. Fixed-length tuples do not.
 * For a union, at least one member must match. Fields typed as `any`
 * or `unknown` also match.
 *
 * @remarks
 * **Important:** The library exports this type to support its type declarations.
 * Use the form and field APIs instead of using this type directly.
 *
 * @typeParam TFormData - Library-managed. Do not specify explicitly.
 */
export type DeepArrayKeys<TFormData> =
  DeepKeysAndValues<TFormData> extends infer TEntry extends AnyDeepKeyAndValue
    ? TEntry extends unknown
      ? [VariableLengthArray<TEntry['value']>] extends [never]
        ? never
        : TEntry['key']
      : never
    : never

/**
 * Selects field paths by matching their value types against `TValue`.
 *
 * The type removes `null` and `undefined` from each field's value type.
 * A path matches if at least one remaining union member is assignable to
 * `TValue`. Fields typed as `any` or `unknown` also match.
 *
 * @remarks
 * **Important:** The library exports this type to support its type declarations.
 * Use the form and field APIs instead of using this type directly.
 *
 * @typeParam TData - Library-managed. Do not specify explicitly.
 * @typeParam TValue - Library-managed. Do not specify explicitly.
 */
export type DeepKeysWhereValueIncludes<TData, TValue> =
  DeepKeysAndValues<TData> extends infer TDeepKeyAndValue
    ? TDeepKeyAndValue extends AnyDeepKeyAndValue
      ? unknown extends TDeepKeyAndValue['value']
        ? TDeepKeyAndValue['key']
        : Extract<NonNullable<TDeepKeyAndValue['value']>, TValue> extends never
          ? never
          : TDeepKeyAndValue['key']
      : never
    : never

/**
 * Extracts the element types from mutable or readonly arrays and tuples.
 *
 * Non-array union members are ignored. If no union member is an array, the
 * result is `never`. For `any` or `unknown`, the result is `unknown`.
 *
 * @remarks
 * **Important:** The library exports this type to support its type declarations.
 * Use the form and field APIs instead of using this type directly.
 *
 * @typeParam TValue - Library-managed. Do not specify explicitly.
 */
export type TryGetArrayElementType<TValue> = unknown extends TValue
  ? unknown
  : TValue extends ReadonlyArray<infer TElement>
    ? TElement
    : never
