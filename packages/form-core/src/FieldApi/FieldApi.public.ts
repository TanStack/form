import type { ResetFieldOptions } from '../FormApi/FormApiFieldMethods.types.public'
import type {
  ScopedErrorTypes,
  ToFieldError,
  FieldErrors as ValidationFieldErrors,
} from '../validation/state.public'
import type { TryGetArrayElementType as FieldWriteElement } from '../deep-keys.public'
import type { FieldUpdateOptions, Updater } from '../types.public'
import type { BaseFormApi, FormApi } from '../FormApi/FormApi.public'
import type { ReadonlyAtom } from '@tanstack/store'
import type { FieldValidators } from '../pipeline/validation/validation.public'
import type { ErrorVisibilityFn } from '../FormApi/errorVisibility.public'
import type { FieldListeners } from '../pipeline/listeners/listeners.public'

/** Interaction and validation flags for a field. */
export interface BaseFieldMeta {
  /**
   * Whether this field or any of its subfields has been touched.
   *
   * A submission attempt touches all fields. For a form group submission,
   * this applies to all fields in the group. Changing or blurring a field
   * also touches it by default.
   */
  isTouched: boolean

  /**
   * Whether this field or any of its subfields has been marked dirty.
   *
   * Changing a value marks the field dirty by default. Returning to the
   * default value does not clear this flag. Use `isDefaultValue` to check
   * whether the current value matches the default.
   *
   * Opposite of `isPristine`.
   */
  isDirty: boolean

  /**
   * Whether this field has been marked as blurred.
   *
   * Blurring a subfield also marks its parent fields as blurred.
   */
  isBlurred: boolean

  /**
   * Whether validation is in progress for this field or any of its subfields.
   */
  isValidating: boolean
}

/**
 * Interaction and validation flags for all subfields, excluding the field itself.
 */
export interface SubfieldsMeta {
  /**
   * Whether all subfields are free of errors, regardless of `errorVisibility`.
   *
   * Opposite of `isAnyInvalid`.
   */
  isEveryValid: boolean

  /**
   * Whether any subfield has errors, regardless of `errorVisibility`.
   *
   * Opposite of `isEveryValid`.
   */
  isAnyInvalid: boolean

  /**
   * Whether all subfields are pristine.
   *
   * Opposite of `isSomeDirty`.
   */
  isEveryPristine: boolean

  /**
   * Whether any subfield is dirty.
   *
   * Opposite of `isEveryPristine`.
   */
  isSomeDirty: boolean

  /** Whether any subfield has been touched directly. */
  isSomeTouched: boolean

  /** Whether validation is in progress for any subfield. */
  isSomeValidating: boolean
}

/**
 * Field errors and validity before applying `errorVisibility`.
 *
 * @typeParam TFieldError - Library-managed. Do not specify explicitly.
 */
export interface OriginalFieldMeta<in out TFieldError> {
  /** All errors on this field before applying `errorVisibility`. */
  errors: ValidationFieldErrors<TFieldError>

  /**
   * Whether this field and all its subfields are free of errors,
   * regardless of `errorVisibility`.
   *
   * Opposite of `isInvalid`.
   */
  isValid: boolean

  /**
   * Whether this field or any subfield has errors, regardless of `errorVisibility`.
   *
   * Opposite of `isValid`.
   */
  isInvalid: boolean
}

/** Field metadata that accepts any field error type. */
export type AnyFieldMeta = FieldMeta<any>

/**
 * Interaction state, validation results, and default value status for a field.
 *
 * @typeParam TFieldError - Library-managed. Do not specify explicitly.
 */
export interface FieldMeta<in out TFieldError> extends BaseFieldMeta {
  /**
   * Whether this field and all its subfields are still pristine.
   *
   * Opposite of `isDirty`.
   */
  isPristine: boolean

  /**
   * Whether the current value matches the default at this field's path.
   *
   * Objects and arrays are compared by value. A dirty field can still
   * match its default.
   */
  isDefaultValue: boolean

  /**
   * Whether this field has been touched directly.
   *
   * Touching a subfield or attempting to submit the form or group can
   * make `isTouched` true while this flag stays false.
   */
  isSelfTouched: boolean

  /**
   * Whether this field itself has been marked dirty, regardless of its subfields.
   */
  isSelfDirty: boolean

  /**
   * Whether this field shows errors or any subfield has errors.
   * Subfield errors count even when the subfield hides them.
   *
   * Opposite of `isValid`.
   */
  isInvalid: boolean

  /**
   * Whether this field's `errors` array is empty, regardless of its subfields.
   * This is also true when `errorVisibility` hides the field's errors.
   */
  isSelfValid: boolean

  /** Whether validation is in progress for this field itself. */
  isSelfValidating: boolean

  /**
   * Whether this field's `errors` array is empty and all subfields are free of errors.
   *
   * Only this field's `errorVisibility` affects this flag. Use `original.isValid`
   * to check validity regardless of error visibility.
   *
   * Opposite of `isInvalid`.
   */
  isValid: boolean

  /** Interaction and validation flags for all fields below this one. */
  subfields: SubfieldsMeta

  /**
   * All errors on this field, or an empty array when `errorVisibility`
   * hides them. Use `original.errors` to read them at any time.
   */
  errors: ValidationFieldErrors<TFieldError>

  /**
   * Errors and validity before applying this field's `errorVisibility` policy.
   */
  original: OriginalFieldMeta<TFieldError>
}

/**
 * The value and metadata you can read or subscribe to through `field.store`.
 *
 * @typeParam TFieldValue - Library-managed. Do not specify explicitly.
 * @typeParam TFieldError - Library-managed. Do not specify explicitly.
 */
export interface FieldState<out TFieldValue, in out TFieldError> {
  /** The current value at this field's path. */
  value: TFieldValue

  /**
   * Interaction state and validation results for this field and its subfields.
   */
  meta: FieldMeta<TFieldError>
}

/**
 * A field whose value type is unknown.
 *
 * @typeParam TFormData - Library-managed. Do not specify explicitly.
 * @typeParam TFormError - Library-managed. Do not specify explicitly.
 * @typeParam TSubmitMeta - Library-managed. Do not specify explicitly.
 */
export type UnknownFieldApi<
  TFormData = unknown,
  TFormError extends ScopedErrorTypes = any,
  TSubmitMeta = undefined,
> = FieldApi<unknown, any, FormApi<TFormData, TFormError, TSubmitMeta>>

type SupportsArrayMethods<TWrite> = [FieldArray<TWrite>] extends [never]
  ? false
  : true

type FieldArrayMethod<TEnabled extends boolean, TMethod> = [TEnabled] extends [
  true,
]
  ? TMethod
  : never

// Only unknown falls through both the non-nullish and nullish branches
type FieldArray<TValue> =
  TValue extends NonNullable<unknown>
    ? Extract<TValue, ReadonlyArray<unknown>>
    : TValue extends null | undefined
      ? never
      : ReadonlyArray<unknown>

type FieldSwapValuesFn = (indexA: number, indexB: number) => void

type FieldMoveValueFn = (
  fromIndex: number,
  toIndex: number,
  options?: FieldUpdateOptions,
) => void

type FieldPushValueFn<in TElement> = (
  value: TElement,
  options?: FieldUpdateOptions,
) => void

type FieldInsertValueFn<in TElement> = (
  index: number,
  value: TElement,
  options?: FieldUpdateOptions,
) => void

type FieldClearValuesFn = (options?: FieldUpdateOptions) => void

type FieldReplaceValueFn<in TElement> = FieldInsertValueFn<TElement>

type FieldRemoveValueFn = (index: number, options?: FieldUpdateOptions) => void

interface FieldFilterFnOptions extends FieldUpdateOptions {
  /**
   * A value to use as `this` when executing `predicate`.
   * See {@link https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/filter#thisarg | MDN's documentation for thisArg}.
   */
  thisArg?: any
}

type FieldFilterValuesFn<out TRead> = (
  predicate: (
    value: FieldArray<TRead>[number],
    index: number,
    array: FieldArray<TRead>,
  ) => boolean,
  options?: FieldFilterFnOptions,
) => void

/**
 * A field you can read, blur, or reset to its default value.
 *
 * You cannot assign a new value through this API.
 *
 * @typeParam TRead - Library-managed. Do not specify explicitly.
 * @typeParam TFieldError - Library-managed. Do not specify explicitly.
 * @typeParam TForm - Library-managed. Do not specify explicitly.
 */
export interface BaseFieldApi<out TRead, in out TFieldError, out TForm> {
  /** The form that owns this field. */
  readonly form: TForm

  /**
   * The full path to this field in the form, such as `users[0].name`.
   *
   * @remarks
   * **Important:** The path includes the form group prefix. A field named
   * `name` in the `guestDetails` group has the path `guestDetails.name`.
   */
  readonly name: string

  /** The current value at this field's path. */
  readonly value: TRead

  /**
   * A read-only {@link https://tanstack.com/store/latest/docs/overview | TanStack Store}
   * containing the field's current value and metadata.
   *
   * Use this store to subscribe to changes in the field's state.
   */
  readonly store: ReadonlyAtom<FieldState<TRead, TFieldError>>

  /**
   * Interaction state and validation results for this field and its subfields.
   */
  readonly meta: FieldMeta<TFieldError>

  /**
   * All errors on this field, or an empty array when `errorVisibility`
   * hides them. This is the same as `meta.errors`.
   *
   * Use `meta.original.errors` to read the field's errors regardless of `errorVisibility`.
   */
  readonly errors: ValidationFieldErrors<TFieldError>

  /**
   * Marks the field as touched and blurred.
   * Runs listeners and validators configured for blur.
   */
  handleBlur: () => void

  /**
   * Restores the default value and resets interaction state for this field
   * and its subfields. Cancels pending validation and notifies reset listeners.
   *
   * Pass `{ keepErrors: true }` to keep errors on this field. Subfield errors
   * always clear.
   *
   * @remarks
   * **Important:** Resetting a field preserves the form's dirty history.
   * After a submission attempt, `isTouched` stays true even when the reset
   * clears `isSelfTouched`.
   */
  reset: (options?: ResetFieldOptions) => void
}

interface FieldValueApi<
  out TRead,
  in TWrite extends TRead,
  in out TFieldError,
  out TForm,
> extends BaseFieldApi<TRead, TFieldError, TForm> {
  /** The current value at this field's path. */
  get value(): TRead

  /**
   * Sets the field's value and triggers a change with the default options.
   * Use `handleChange` to pass an updater function or custom options.
   */
  set value(next: TWrite)

  /**
   * Updates the field with a new value or a function of its previous value.
   *
   * By default, a change
   * - marks the field as touched
   * - marks the field as dirty
   * - runs change listeners
   * - runs change validators
   *
   * This also applies when the value stays the same.
   *
   * Use `options` to control how the field is updated.
   *
   * @example
   * ```ts
   * // Supply a new name.
   * field.handleChange('John')
   *
   * // Trim the current name.
   * field.handleChange((previousValue) => previousValue.trim())
   * ```
   */
  handleChange: (
    value: Updater<TRead, TWrite>,
    options?: FieldUpdateOptions,
  ) => void
}

interface FieldArrayApi<out TRead, in TElement, TEnabled extends boolean> {
  /**
   * Swaps two array elements and moves their fields with them. Both indexes must exist.
   *
   * @example
   * ```ts
   * // Starting with ['a', 'b', 'c']
   * field.swapValues(0, 2)
   * // field.value is now ['c', 'b', 'a']
   * ```
   */
  swapValues: FieldArrayMethod<TEnabled, FieldSwapValuesFn>

  /**
   * Moves an array element from `fromIndex` to `toIndex`, shifting the
   * elements in between. Both indexes must exist.
   *
   * @example
   * ```ts
   * // Starting with ['a', 'b', 'c']
   * field.moveValue(0, 2)
   * // field.value is now ['b', 'c', 'a']
   * ```
   */
  moveValue: FieldArrayMethod<TEnabled, FieldMoveValueFn>

  /**
   * Appends a value to the array. If the field is `null` or `undefined`,
   * set it to an array first.
   */
  pushValue: FieldArrayMethod<TEnabled, FieldPushValueFn<TElement>>

  /**
   * Inserts a value at `index`, shifting elements at and after it to the right.
   * Use the array length as the index to append the value.
   *
   * @example
   * ```ts
   * // Insert 'x' before 'b' in ['a', 'b', 'c'].
   * field.insertValue(1, 'x')
   * // field.value is now ['a', 'x', 'b', 'c']
   *
   * // Append 'd' after the last element.
   * field.insertValue(field.value.length, 'd')
   * // field.value is now ['a', 'x', 'b', 'c', 'd']
   * ```
   */
  insertValue: FieldArrayMethod<TEnabled, FieldInsertValueFn<TElement>>

  /** Removes all elements and their fields, leaving an empty array. */
  clearValues: FieldArrayMethod<TEnabled, FieldClearValuesFn>

  /**
   * Replaces the element at an existing index and keeps its field in place.
   * By default, change validation also runs for that element and its subfields.
   */
  replaceValue: FieldArrayMethod<TEnabled, FieldReplaceValueFn<TElement>>

  /**
   * Removes the element at an existing index and shifts later elements to the left.
   */
  removeValue: FieldArrayMethod<TEnabled, FieldRemoveValueFn>

  /**
   * Filters the field's array using the same predicate as
   * {@link https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/filter | Array.prototype.filter()}.
   *
   * Updates the field's value with the filtered array.
   *
   * @example
   * ```ts
   * field.filterValues((guest) => guest.isAttending)
   * ```
   */
  filterValues: FieldArrayMethod<TEnabled, FieldFilterValuesFn<TRead>>
}

/**
 * A field you can read and update.
 *
 * The field may accept a narrower range of values than it can return.
 *
 * @typeParam TRead - Library-managed. Do not specify explicitly.
 * @typeParam TWrite - Library-managed. Do not specify explicitly.
 * @typeParam TFieldError - Library-managed. Do not specify explicitly.
 * @typeParam TForm - Library-managed. Do not specify explicitly.
 */
export interface MutableFieldApi<
  out TRead,
  TWrite extends TRead,
  in out TFieldError,
  out TForm,
>
  extends
    FieldValueApi<TRead, TWrite, TFieldError, TForm>,
    FieldArrayApi<
      TRead,
      FieldWriteElement<TWrite>,
      SupportsArrayMethods<TWrite>
    > {}

type FormFieldArrayMethods<TRead, TWrite> =
  SupportsArrayMethods<TWrite> extends true
    ? FieldArrayApi<TRead, FieldArray<TWrite>[number], true>
    : DisabledArrayMethods

type AnyArrayMethods = FieldArrayApi<any, any, true>

// Show the message in call errors without accepting the string itself as `this`.
type ArrayFieldRequired = 'This field does not accept arrays.' & {
  readonly __error: never
}

// A field with array methods can still be passed to a scalar-only writer.
// Restricting the receiver prevents that writer from calling the methods.
type DisabledArrayMethods = {
  [K in keyof AnyArrayMethods]: (
    this: ArrayFieldRequired,
    ...args: Parameters<AnyArrayMethods[K]>
  ) => void
}

/**
 * A type helper for reading a field's value.
 *
 * - `ReadonlyFormField` accepts any field.
 * - `ReadonlyFormField<T>` accepts any field whose value matches the specified type.
 *
 * The component cannot set a new field value. It can still change the
 * field's state by calling `field.handleBlur()` or `field.reset()`.
 *
 * @typeParam TRead - The type of `field.value`. Defaults to `unknown`.
 */
export type ReadonlyFormField<TRead = unknown> = BaseFieldApi<
  TRead,
  any,
  BaseFormApi
>

/**
 * A type helper for reading and changing a field's value.
 *
 * With one type argument, you read and write the same type. For example,
 * `FormField<string>` lets you read a string and write any string.
 *
 * A field must accept every value you can write. If you only write some
 * of the values you can read, specify a narrower write type to accept
 * more fields.
 *
 * @remarks
 * **Important:** Array methods are available when the write type includes
 * an array, even if the current value is a string. If the value might not
 * be an array, as with `FormField<string | string[]>`, check
 * `Array.isArray(field.value)` before calling these methods.
 *
 * @typeParam TRead - The type of `field.value` when read.
 * @typeParam TWrite - The type of value you can write. Defaults to `TRead`.
 *
 * @example
 * ```ts
 * // Trim strings and replace null with an empty string.
 * function trimName(field: FormField<string | null, string>) {
 *   field.handleChange((previous) => previous?.trim() ?? '')
 * }
 *
 * // Both fields work because trimName only writes strings.
 * declare const nameField: FormField<string>
 * declare const nicknameField: FormField<string | null>
 *
 * trimName(nameField)
 * trimName(nicknameField)
 * ```
 */
export type FormField<TRead, TWrite extends TRead = TRead> = FieldValueApi<
  TRead,
  TWrite,
  any,
  BaseFormApi
> &
  FormFieldArrayMethods<TRead, TWrite>

/**
 * A field with access to its owning form. You can read and write the same
 * value type.
 *
 * @typeParam TFieldValue - Library-managed. Do not specify explicitly.
 * @typeParam TFieldError - Library-managed. Do not specify explicitly.
 * @typeParam TForm - Library-managed. Do not specify explicitly.
 */
export interface FieldApi<
  in out TFieldValue,
  in out TFieldError,
  in out TForm,
> extends MutableFieldApi<TFieldValue, TFieldValue, TFieldError, TForm> {
  /** The form that owns this field. */
  form: TForm
}

/**
 * Options for naming a field, validating its value, and responding to events.
 *
 * @typeParam TFieldData - Library-managed. Do not specify explicitly.
 * @typeParam TFieldName - Library-managed. Do not specify explicitly.
 * @typeParam TFieldValue - Library-managed. Do not specify explicitly.
 * @typeParam TFieldValidators - Library-managed. Do not specify explicitly.
 * @typeParam TInheritedFieldError - Library-managed. Do not specify explicitly.
 * @typeParam TFormData - Library-managed. Do not specify explicitly.
 * @typeParam TFormError - Library-managed. Do not specify explicitly.
 * @typeParam TSubmitMeta - Library-managed. Do not specify explicitly.
 */
export interface FieldApiOptions<
  in out TFieldData,
  in out TFieldName,
  in out TFieldValue,
  in out TFieldValidators extends FieldValidators<
    TFieldData,
    TFieldValue,
    TFormData,
    NoInfer<TSubmitMeta>
  >,
  in out TInheritedFieldError,
  in out TFormData,
  in out TFormError extends ScopedErrorTypes,
  TSubmitMeta = undefined,
> {
  /**
   * The field path, such as `users[0].name`. When configuring a field
   * through a form group, use a path relative to the group.
   */
  name: TFieldName

  /**
   * Controls whether this field shows its errors. Return `true` to show all
   * of them or `false` to hide them all. Either way, `field.meta.original.errors`
   * contains the full list.
   *
   * By default, it uses the form's policy. Without either, all errors are visible.
   *
   * @example
   * ```ts
   * errorVisibility: ({ fieldState }) => fieldState.meta.isTouched,
   * ```
   */
  errorVisibility?: ErrorVisibilityFn<TFormData>

  /**
   * Whether this field receives errors that form or form group validators
   * report for its subfields. The boundary closest to the error path wins.
   *
   * @default `false`
   */
  errorBoundary?: boolean

  /**
   * Validators for this field's value. Each entry can run a function or a
   * Standard Schema. Keep the number of entries fixed while the field is mounted.
   *
   * @example
   * ```ts
   * validators: [
   *   {
   *     triggers: ['blur'],
   *     run: ({ value }) => {
   *       if (value.trim().length === 0) {
   *         return 'Name is required'
   *       }
   *     },
   *   },
   * ],
   * ```
   */
  validators?: TFieldValidators

  /**
   * Callbacks that respond to field events. Return a promise for asynchronous
   * work so the library can track it. Validation and submission continue
   * without waiting for the promise.
   *
   * Keep the number of entries fixed while the field is mounted.
   *
   * @example
   * ```ts
   * listeners: [
   *   {
   *     triggers: ['change'],
   *     triggerDebounceMs: 300,
   *     run: ({ value }) => saveDraft(value),
   *   },
   * ],
   * ```
   */
  listeners?:
    | FieldListeners<
        TFieldData,
        TFieldValue,
        NoInfer<ToFieldError<TFieldValidators, TInheritedFieldError>>,
        TFormData,
        TFormError,
        NoInfer<TSubmitMeta>
      >
    // explicit undefined is tsconfig-dependent, so leave this
    | undefined
}
