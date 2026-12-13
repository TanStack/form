/**
 * @private
 */
export type UnwrapOneLevelOfArray<T> = T extends (infer U)[] ? U : T

/**
 * @private
 * Helper type that rejects synchronous validators that return Promises.
 * If the validator is a function returning a Promise, the type becomes `never`.
 * Uses infer to extract the return type and handles `any` specially to avoid
 * rejecting mock functions and other uses of `any`.
 */
export type RejectPromiseValidator<T> = T extends (...args: any[]) => infer R
  ? // Check if R is `any` - if so, allow it (common with mocks)
    0 extends 1 & R
    ? T
    : // Otherwise, reject if it's a Promise
      [R] extends [Promise<any> | PromiseLike<any>]
      ? never
      : T
  : T

type Narrowable = string | number | bigint | boolean

type NarrowRaw<A> =
  | (A extends [] ? [] : never)
  | (A extends Narrowable ? A : never)
  | {
      [K in keyof A]: A[K] extends Function ? A[K] : NarrowRaw<A[K]>
    }

type Try<A1, A2, Catch = never> = A1 extends A2 ? A1 : Catch

/**
 * @private
 */
export type Narrow<A> = Try<A, [], NarrowRaw<A>>

export interface AnyDeepKeyAndValue<
  K extends string = string,
  V extends any = any,
> {
  key: K
  value: V
}

export type ArrayAccessor<TParent extends AnyDeepKeyAndValue> =
  `${TParent['key'] extends never ? '' : TParent['key']}[${number}]`

export interface ArrayDeepKeyAndValue<
  in out TParent extends AnyDeepKeyAndValue,
  in out T extends ReadonlyArray<any>,
> extends AnyDeepKeyAndValue {
  key: ArrayAccessor<TParent>
  value: T[number] | Nullable<TParent['value']>
}

export type DeepKeyAndValueArray<
  TParent extends AnyDeepKeyAndValue,
  T extends ReadonlyArray<any>,
  TAcc,
  TVisited = never,
  TDepth extends ReadonlyArray<unknown> = [],
> = DeepKeysAndValuesImpl<
  NonNullable<T[number]>,
  ArrayDeepKeyAndValue<TParent, T>,
  TAcc | ArrayDeepKeyAndValue<TParent, T>,
  TVisited,
  TDepth
>

export type TupleAccessor<
  TParent extends AnyDeepKeyAndValue,
  TKey extends string,
> = `${TParent['key'] extends never ? '' : TParent['key']}[${TKey}]`

export interface TupleDeepKeyAndValue<
  in out TParent extends AnyDeepKeyAndValue,
  in out T,
  in out TKey extends AllTupleKeys<T>,
> extends AnyDeepKeyAndValue {
  key: TupleAccessor<TParent, TKey>
  value: T[TKey] | Nullable<TParent['value']>
}

export type AllTupleKeys<T> = T extends any ? keyof T & `${number}` : never

export type DeepKeyAndValueTuple<
  TParent extends AnyDeepKeyAndValue,
  T extends ReadonlyArray<any>,
  TAcc,
  TAllKeys extends AllTupleKeys<T> = AllTupleKeys<T>,
  TVisited = never,
  TDepth extends ReadonlyArray<unknown> = [],
> = TAllKeys extends any
  ? DeepKeysAndValuesImpl<
      NonNullable<T[TAllKeys]>,
      TupleDeepKeyAndValue<TParent, T, TAllKeys>,
      TAcc | TupleDeepKeyAndValue<TParent, T, TAllKeys>,
      TVisited,
      TDepth
    >
  : never

export type AllObjectKeys<T> = T extends any
  ? keyof T & (string | number)
  : never

export type ObjectAccessor<
  TParent extends AnyDeepKeyAndValue,
  TKey extends string | number,
> = TParent['key'] extends never ? `${TKey}` : `${TParent['key']}.${TKey}`

export type Nullable<T> = T & (undefined | null)

export type ObjectValue<
  TParent extends AnyDeepKeyAndValue,
  T,
  TKey extends AllObjectKeys<T>,
> = T[TKey] | Nullable<TParent['value']>

export interface ObjectDeepKeyAndValue<
  in out TParent extends AnyDeepKeyAndValue,
  in out T,
  in out TKey extends AllObjectKeys<T>,
> extends AnyDeepKeyAndValue {
  key: ObjectAccessor<TParent, TKey>
  value: ObjectValue<TParent, T, TKey>
}

export type DeepKeyAndValueObject<
  TParent extends AnyDeepKeyAndValue,
  T,
  TAcc,
  TAllKeys extends AllObjectKeys<T> = AllObjectKeys<T>,
  TVisited = never,
  TDepth extends ReadonlyArray<unknown> = [],
> = TAllKeys extends any
  ? DeepKeysAndValuesImpl<
      NonNullable<T[TAllKeys]>,
      ObjectDeepKeyAndValue<TParent, T, TAllKeys>,
      TAcc | ObjectDeepKeyAndValue<TParent, T, TAllKeys>,
      TVisited,
      TDepth
    >
  : never

export type UnknownAccessor<TParent extends AnyDeepKeyAndValue> =
  TParent['key'] extends never ? string : `${TParent['key']}.${string}`

export interface UnknownDeepKeyAndValue<
  TParent extends AnyDeepKeyAndValue,
> extends AnyDeepKeyAndValue {
  key: UnknownAccessor<TParent>
  value: unknown
}

type UnknownArrayAccessor<TParent extends AnyDeepKeyAndValue> =
  `${TParent['key'] extends never ? '' : TParent['key']}[${number}]${string}`

interface UnknownArrayDeepKeyAndValue<
  TParent extends AnyDeepKeyAndValue,
> extends AnyDeepKeyAndValue {
  key: UnknownArrayAccessor<TParent>
  value: unknown
}

type RecursiveDeepKeyAndValue<T, TParent extends AnyDeepKeyAndValue> =
  | (Extract<T, ReadonlyArray<any>> extends never
      ? never
      : UnknownArrayDeepKeyAndValue<TParent>)
  | (Extract<Exclude<T, ReadonlyArray<any> | Date>, object> extends never
      ? never
      : UnknownDeepKeyAndValue<TParent>)

type VisitedTypeTag<T> = <G>() => G extends T ? 1 : 2

type MaxRecursionDepth = 12

export type DeepKeysAndValues<T> =
  DeepKeysAndValuesImpl<T> extends infer R extends AnyDeepKeyAndValue
    ? R
    : never

export type DeepKeysAndValuesImpl<
  T,
  TParent extends AnyDeepKeyAndValue = never,
  TAcc = never,
  TVisited = never,
  TDepth extends ReadonlyArray<unknown> = [],
> = unknown extends T
  ? TAcc | UnknownDeepKeyAndValue<TParent>
  : [T] extends [never]
    ? never
    : [T] extends [string | number | boolean | bigint | symbol | Date]
      ? TAcc
      : TDepth['length'] extends MaxRecursionDepth
        ? TAcc | RecursiveDeepKeyAndValue<T, TParent>
        : VisitedTypeTag<T> extends TVisited
          ? TAcc | RecursiveDeepKeyAndValue<T, TParent>
          : DeepKeysAndValuesDistribute<
              T,
              TParent,
              TAcc,
              TVisited | VisitedTypeTag<T>,
              [...TDepth, unknown]
            >

type DeepKeysAndValuesDistribute<
  T,
  TParent extends AnyDeepKeyAndValue,
  TAcc,
  TVisited,
  TDepth extends ReadonlyArray<unknown>,
> = T extends string | number | boolean | bigint | Date
  ? TAcc
  : T extends ReadonlyArray<any>
    ? number extends T['length']
      ? DeepKeyAndValueArray<
          TParent,
          T,
          TAcc,
          TVisited | VisitedTypeTag<T>,
          TDepth
        >
      : DeepKeyAndValueTuple<
          TParent,
          T,
          TAcc,
          AllTupleKeys<T>,
          TVisited | VisitedTypeTag<T>,
          TDepth
        >
    : keyof T extends never
      ? TAcc | UnknownDeepKeyAndValue<TParent>
      : T extends object
        ? DeepKeyAndValueObject<
            TParent,
            T,
            TAcc,
            AllObjectKeys<T>,
            TVisited | VisitedTypeTag<T>,
            TDepth
          >
        : TAcc

export type DeepRecord<T> = {
  [TRecord in DeepKeysAndValues<T> as TRecord['key']]: TRecord['value']
}

/**
 * The keys of an object or array, deeply nested.
 */
export type DeepKeys<T> = unknown extends T
  ? string
  : DeepKeysAndValues<T>['key']

/**
 * Infer the type of a deeply nested property within an object or an array.
 */
export type DeepValue<TValue, TAccessor> = unknown extends TValue
  ? TValue
  : TAccessor extends DeepKeys<TValue>
    ? DeepRecord<TValue>[TAccessor]
    : never

/**
 * The keys of an object or array, deeply nested and only with a value of TValue
 */
export type DeepKeysOfType<TData, TValue> = Extract<
  DeepKeysAndValues<TData>,
  AnyDeepKeyAndValue<string, TValue>
>['key']

/**
 * Maps the deep keys of TFormData to the shallow keys of TFieldGroupData.
 *  Since using template strings as keys is impractical, it relies on shallow keys only.
 */
export type FieldsMap<TFormData, TFieldGroupData> =
  TFieldGroupData extends any[]
    ? never
    : string extends keyof TFieldGroupData
      ? never
      : {
          [K in keyof TFieldGroupData]: DeepKeysOfType<
            TFormData,
            TFieldGroupData[K]
          >
        }
