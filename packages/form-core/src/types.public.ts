export type UpdateFn<in TRead, out TWrite extends TRead = TRead> = (
  previousValue: TRead,
) => TWrite

export type Updater<TRead, TWrite extends TRead = TRead> =
  TWrite | UpdateFn<TRead, TWrite>

export interface FieldUpdateOptions {
  /**
   * Whether to mark the field as touched from the update.
   *
   * @default true
   */
  markAsTouched?: boolean
  /**
   * Whether to mark the field as dirty from the update.
   *
   * @default true
   */
  markAsDirty?: boolean
  /**
   * Whether to mark the field as blurred from the update.
   *
   * @default: Only true if the emitted event is a blur
   */
  markAsBlurred?: boolean
  /**
   * Whether to cause a validation run from the update.
   *
   * @default true
   */
  causeValidation?: boolean
}

export type OneOrMany<TValue> = TValue | Array<TValue>
export type ReadonlyOneOrMany<TValue> = TValue | ReadonlyArray<TValue>

/**
 * A value that may or may not be a promise. Compatible with `await`.
 */
export type Awaitable<TReturn> = TReturn | Promise<TReturn>
