import type {
  NonSubmitEventContext,
  SubmitEventContext,
} from '../eventContext.lib'
import type { FormListenerTriggers } from './formListeners.public'
import type { FormApi } from '../../FormApi/FormApi.public'
import type { FieldApi, UnknownFieldApi } from '../../FieldApi/FieldApi.public'
import type { ScopedErrorTypes } from '../../validation/state.public'
import type { DeepKeys } from '../../deep-keys.public'

/**
 * Events that can invoke a listener configured on a field.
 *
 * - `'change'`: The field, one of its descendants, or a watched field reported
 *   a value change.
 * - `'blur'`: The field, one of its descendants, or a watched field was
 *   blurred.
 * - `'submit'`: A submission attempt notified the field before validation.
 * - `'mount'`: The field or a watched field was registered.
 * - `'reset'`: The field or a watched field was reset directly or as part of a
 *   form reset.
 * - `'unmount'`: The field or a watched field was unregistered.
 */
export type FieldListenerTriggers = FormListenerTriggers | 'unmount'

/**
 * Context used to conditionally enable or debounce a listener.
 *
 * @typeParam TFormData - Library-managed. Do not specify explicitly.
 * @typeParam TValue - Library-managed. Do not specify explicitly.
 */
export interface ListenerPredicateContext<
  in out TFormData,
  out TValue,
  TSubmitMeta = undefined,
> {
  /** The form associated with the listener event. */
  formApi: FormApi<TFormData, any, TSubmitMeta>
  /**
   * The field associated with the listener event, when available.
   *
   * For a field listener, this is the field that owns the listener even when
   * the event came from one of its `watchFields`. It is `undefined` for
   * form-level `'mount'`, `'reset'`, and `'submit'` events.
   */
  triggerFieldApi?: UnknownFieldApi<TFormData, any, TSubmitMeta>
  /** The value in the listener's scope when the event occurred. */
  value: TValue
  submitMeta?: TSubmitMeta
}

/**
 * Decides whether a listener is enabled for a matching event.
 *
 * The predicate is only called after its configured trigger matches the
 * current event.
 *
 * @example
 * ```ts
 * when: ({ formApi }) => formApi.state.isDirty,
 * ```
 *
 * @typeParam TFormData - Library-managed. Do not specify explicitly.
 * @typeParam TValue - Library-managed. Do not specify explicitly.
 */
export type ListenerPredicateFn<
  in out TFormData,
  in out TValue,
  TSubmitMeta = undefined,
> = (
  context: ListenerPredicateContext<TFormData, TValue, TSubmitMeta>,
) => boolean

/**
 * Configures a listener trigger with an optional condition.
 *
 * @typeParam TTriggers - Library-managed. Do not specify explicitly.
 * @typeParam TFormData - Library-managed. Do not specify explicitly.
 * @typeParam TValue - Library-managed. Do not specify explicitly.
 */
export interface ListenerTriggerConfig<
  out TTriggers extends FieldListenerTriggers,
  in out TFormData,
  in out TValue,
  TSubmitMeta = undefined,
> {
  /** The event to match before evaluating `when`. */
  trigger: TTriggers
  /**
   * Whether the listener is enabled when `trigger` occurs.
   *
   * A function receives the current listener context.
   *
   * @example
   * ```ts
   * when: ({ formApi }) => formApi.state.isDirty,
   * ```
   *
   * @default true
   */
  when?: boolean | ListenerPredicateFn<TFormData, TValue, TSubmitMeta>
}

/**
 * A listener event, optionally paired with a condition that enables it.
 *
 * A string enables the trigger unconditionally. Use the object form to add a
 * boolean or predicate condition. Omitting `when` from the object form also
 * enables the trigger unconditionally.
 *
 * @example
 * ```ts
 * triggers: [
 *   'blur',
 *   {
 *     trigger: 'change',
 *     when: ({ formApi }) => formApi.state.isDirty,
 *   },
 * ],
 * ```
 *
 * @typeParam TTriggers - Library-managed. Do not specify explicitly.
 * @typeParam TFormData - Library-managed. Do not specify explicitly.
 * @typeParam TValue - Library-managed. Do not specify explicitly.
 */
export type ListenerTriggerOption<
  TTriggers extends FieldListenerTriggers,
  TFormData,
  TValue,
  TSubmitMeta = undefined,
> = TTriggers | ListenerTriggerConfig<TTriggers, TFormData, TValue, TSubmitMeta>

/**
 * Calculates a listener's debounce delay from the current event context.
 *
 * The function is called after a trigger matches and its condition is enabled.
 * The returned number is interpreted as milliseconds; values less than or
 * equal to `0` run immediately. Only `'change'` and `'blur'` events call this
 * function; lifecycle and submission events run immediately.
 *
 * @example
 * ```ts
 * triggerDebounceMs: ({ triggerFieldApi }) =>
 *   triggerFieldApi?.name === 'search' ? 300 : 0,
 * ```
 *
 * @typeParam TFormData - Library-managed. Do not specify explicitly.
 * @typeParam TValue - Library-managed. Do not specify explicitly.
 */
export type ListenerDebounceFn<
  in out TFormData,
  in out TValue,
  TSubmitMeta = undefined,
> = (
  context: ListenerPredicateContext<TFormData, TValue, TSubmitMeta>,
) => number

/**
 * Configuration shared by form and field listeners.
 *
 * @typeParam TTriggers - Library-managed. Do not specify explicitly.
 * @typeParam TFormData - Library-managed. Do not specify explicitly.
 * @typeParam TValue - Library-managed. Do not specify explicitly.
 */
export interface Listener<
  out TTriggers extends FieldListenerTriggers,
  in out TFormData,
  in out TValue,
  TSubmitMeta = undefined,
> {
  /**
   * The debounce delay in milliseconds before the listener runs.
   *
   * A function recalculates the delay for each matching change or blur event.
   * Repeated matching events restart the delay. The callback receives current
   * values when execution begins. Values less than or equal to `0` run
   * immediately. Lifecycle and submission events always run immediately.
   *
   * @default 0
   */
  triggerDebounceMs?:
    number | ListenerDebounceFn<TFormData, TValue, TSubmitMeta>
  /**
   * The events that can invoke the listener.
   *
   * The listener runs at most once for an event, even if multiple entries
   * match. An empty array disables the listener.
   *
   * @example
   * ```ts
   * triggers: [
   *   'blur',
   *   {
   *     trigger: 'change',
   *     when: ({ formApi }) => formApi.state.isDirty,
   *   },
   * ],
   * ```
   */
  triggers: Array<
    ListenerTriggerOption<TTriggers, TFormData, TValue, TSubmitMeta>
  >
}

interface BaseFieldListenerContext<
  out TFieldName,
  in out TFieldValue,
  in out TFieldError,
  in out TFormData,
  in out TFormError extends ScopedErrorTypes,
  TSubmitMeta,
> {
  /** The listening field's value when the callback begins executing. */
  value: TFieldValue
  /**
   * The field that owns the listener.
   *
   * This remains the listening field when an event arrives through
   * `watchFields`.
   */
  fieldApi: FieldApi<
    TFieldName,
    TFieldValue,
    TFieldError,
    TFormData,
    TFormError,
    TSubmitMeta
  >
  /** The form that owns the field. */
  formApi: FormApi<TFormData, TFormError, TSubmitMeta>
  /**
   * Aborted when this invocation is canceled or replaced by a newer one.
   *
   * Use this signal for cooperative early exit. Return asynchronous work's
   * promise to keep it attached to this invocation's lifetime.
   */
  signal: AbortSignal
}

interface FieldListenerSubmitContext<
  out TFieldName,
  in out TFieldValue,
  in out TFieldError,
  in out TFormData,
  in out TFormError extends ScopedErrorTypes,
  TSubmitMeta,
>
  extends
    BaseFieldListenerContext<
      TFieldName,
      TFieldValue,
      TFieldError,
      TFormData,
      TFormError,
      TSubmitMeta
    >,
    SubmitEventContext<TSubmitMeta> {}

interface FieldListenerNonSubmitContext<
  out TFieldName,
  in out TFieldValue,
  in out TFieldError,
  in out TFormData,
  in out TFormError extends ScopedErrorTypes,
  TSubmitMeta,
  TEvent extends FieldListenerTriggers,
>
  extends
    BaseFieldListenerContext<
      TFieldName,
      TFieldValue,
      TFieldError,
      TFormData,
      TFormError,
      TSubmitMeta
    >,
    NonSubmitEventContext<TEvent> {}

type FieldListenerEventContext<
  TFieldName,
  TFieldValue,
  TFieldError,
  TFormData,
  TFormError extends ScopedErrorTypes,
  TSubmitMeta,
  TEvent extends FieldListenerTriggers,
> = TEvent extends 'submit'
  ? FieldListenerSubmitContext<
      TFieldName,
      TFieldValue,
      TFieldError,
      TFormData,
      TFormError,
      TSubmitMeta
    >
  : FieldListenerNonSubmitContext<
      TFieldName,
      TFieldValue,
      TFieldError,
      TFormData,
      TFormError,
      TSubmitMeta,
      TEvent
    >

/**
 * Context passed to a field listener.
 *
 * @typeParam TFieldName - Library-managed. Do not specify explicitly.
 * @typeParam TFieldValue - Library-managed. Do not specify explicitly.
 * @typeParam TFieldError - Library-managed. Do not specify explicitly.
 * @typeParam TFormData - Library-managed. Do not specify explicitly.
 * @typeParam TFormError - Library-managed. Do not specify explicitly.
 */
export type FieldListenerContext<
  TFieldName,
  TFieldValue,
  TFieldError,
  TFormData,
  TFormError extends ScopedErrorTypes,
  TSubmitMeta = undefined,
> = FieldListenerEventContext<
  TFieldName,
  TFieldValue,
  TFieldError,
  TFormData,
  TFormError,
  TSubmitMeta,
  FieldListenerTriggers
>

/**
 * A callback invoked when a field listener runs.
 *
 * The return value is ignored. A returned promise is observed without delaying
 * validation or submission. Failures are reported to the console while the
 * invocation is active; failures after cancellation are suppressed.
 *
 * @example
 * ```ts
 * run: ({ value, fieldApi }) => {
 *   const trimmedValue = value.trim()
 *   if (trimmedValue !== value) {
 *     fieldApi.handleChange(trimmedValue)
 *   }
 * },
 * ```
 *
 * @typeParam TFieldName - Library-managed. Do not specify explicitly.
 * @typeParam TFieldValue - Library-managed. Do not specify explicitly.
 * @typeParam TFieldError - Library-managed. Do not specify explicitly.
 * @typeParam TFormData - Library-managed. Do not specify explicitly.
 * @typeParam TFormError - Library-managed. Do not specify explicitly.
 */
export type FieldListenerFn<
  in TFieldName,
  in out TFieldValue,
  in out TFieldError,
  in out TFormData,
  in out TFormError extends ScopedErrorTypes,
  TSubmitMeta = undefined,
> = (
  context: FieldListenerContext<
    TFieldName,
    TFieldValue,
    TFieldError,
    TFormData,
    TFormError,
    TSubmitMeta
  >,
) => void

/** A field listener with type-erased field and form types. */
export type AnyFieldListener = FieldListener<any, any, any, any, any, any, any>

/**
 * A listener configured on a field.
 *
 * `'change'` and `'blur'` events from descendant fields propagate to their
 * ancestor field listeners. Use `watchFields` to receive matching events from
 * other fields.
 *
 * @example
 * ```ts
 * listeners: [
 *   {
 *     triggers: ['change', 'blur'],
 *     triggerDebounceMs: 200,
 *     watchFields: ['displayName'],
 *     run: ({ value, formApi }) => {
 *       saveContact({
 *         displayName: formApi.getFieldValue('displayName'),
 *         email: value,
 *       })
 *     },
 *   },
 * ],
 * ```
 *
 * @typeParam TFieldData - Library-managed. Do not specify explicitly.
 * @typeParam TFieldName - Library-managed. Do not specify explicitly.
 * @typeParam TFieldValue - Library-managed. Do not specify explicitly.
 * @typeParam TFieldError - Library-managed. Do not specify explicitly.
 * @typeParam TFormData - Library-managed. Do not specify explicitly.
 * @typeParam TFormError - Library-managed. Do not specify explicitly.
 */
export interface FieldListener<
  in out TFieldData,
  in TFieldName,
  in out TFieldValue,
  in out TFieldError,
  in out TFormData,
  in out TFormError extends ScopedErrorTypes,
  TSubmitMeta = undefined,
> extends Listener<
  FieldListenerTriggers,
  TFieldData,
  TFieldValue,
  TSubmitMeta
> {
  /**
   * Called when an enabled field trigger occurs.
   *
   * The return value is ignored. A returned promise is observed without delaying
   * validation or submission. Failures are reported to the console while the
   * invocation is active; failures after cancellation are suppressed.
   *
   * @example
   * ```ts
   * run: ({ value, fieldApi }) => {
   *   const trimmedValue = value.trim()
   *   if (trimmedValue !== value) {
   *     fieldApi.handleChange(trimmedValue)
   *   }
   * },
   * ```
   */
  run: FieldListenerFn<
    TFieldName,
    TFieldValue,
    TFieldError,
    TFormData,
    TFormError,
    TSubmitMeta
  >
  /**
   * Other fields whose matching events should also invoke this listener.
   *
   * The callback still receives this listener's `fieldApi` and `value`, not
   * the watched field or its value.
   *
   * When omitted, the listener receives matching events from its own field and
   * propagated descendant events only.
   *
   * @example
   * ```ts
   * watchFields: ['firstName', 'lastName'],
   * ```
   */
  watchFields?: Array<DeepKeys<TFieldData>>
}

/**
 * Listener configurations evaluated in array order for each field event.
 *
 * A debounced listener may execute after later, non-debounced listeners.
 *
 * @example
 * ```ts
 * listeners: [
 *   {
 *     triggers: ['change', 'blur'],
 *     triggerDebounceMs: 200,
 *     watchFields: ['displayName'],
 *     run: ({ value, formApi }) => {
 *       saveContact({
 *         displayName: formApi.getFieldValue('displayName'),
 *         email: value,
 *       })
 *     },
 *   },
 * ],
 * ```
 *
 * @typeParam TFieldData - Library-managed. Do not specify explicitly.
 * @typeParam TFieldName - Library-managed. Do not specify explicitly.
 * @typeParam TFieldValue - Library-managed. Do not specify explicitly.
 * @typeParam TFieldError - Library-managed. Do not specify explicitly.
 * @typeParam TFormData - Library-managed. Do not specify explicitly.
 * @typeParam TFormError - Library-managed. Do not specify explicitly.
 */
export type FieldListeners<
  TFieldData,
  TFieldName,
  TFieldValue,
  TFieldError,
  TFormData,
  TFormError extends ScopedErrorTypes,
  TSubmitMeta = undefined,
> = Array<
  FieldListener<
    TFieldData,
    TFieldName,
    TFieldValue,
    TFieldError,
    TFormData,
    TFormError,
    TSubmitMeta
  >
>
