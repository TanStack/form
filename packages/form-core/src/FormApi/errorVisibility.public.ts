import type { FormState } from './FormApi.public'
import type { ScopedErrorTypes } from '../validation/state.public'

export interface ErrorVisibilitySubfieldsMeta {
  readonly isEveryPristine: boolean
  readonly isSomeDirty: boolean
  readonly isSomeTouched: boolean
  readonly isSomeValidating: boolean
}

export interface ErrorVisibilityFieldMeta {
  readonly isTouched: boolean
  readonly isSelfTouched: boolean
  readonly isDirty: boolean
  readonly isSelfDirty: boolean
  readonly isPristine: boolean
  readonly isDefaultValue: boolean
  readonly isBlurred: boolean
  readonly isValidating: boolean
  readonly isSelfValidating: boolean
  readonly subfields: ErrorVisibilitySubfieldsMeta
}

export interface ErrorVisibilityFieldState {
  readonly value: unknown
  readonly meta: ErrorVisibilityFieldMeta
}

export interface ErrorVisibilityContext<in out TFormData> {
  readonly state: FormState<TFormData, ScopedErrorTypes>
  readonly fieldState: ErrorVisibilityFieldState
}

export type ErrorVisibilityFn<in out TFormData> = (
  context: ErrorVisibilityContext<TFormData>,
) => boolean

/**
 * Form or group state available to a reusable error visibility policy.
 *
 * `values` is `unknown` because the policy can be used with different form shapes.
 */
export type ReusableErrorVisibilityState = FormState<unknown, ScopedErrorTypes>

/** State available to a visibility policy shared across different form shapes. */
export interface ReusableErrorVisibilityContext {
  /** Form state with group-scoped flags and counters for fields in a form group. */
  readonly state: ReusableErrorVisibilityState
  /** The field whose errors the policy controls. */
  readonly fieldState: ErrorVisibilityFieldState
}

/**
 * An error visibility policy that accepts forms with different value and error types.
 *
 * @typeParam TFormData - Library-managed. Do not specify explicitly.
 * @typeParam TFormErrorTypes - Library-managed. Do not specify explicitly.
 */
export type ReusableErrorVisibility = <TFormData>(
  context: ErrorVisibilityContext<TFormData>,
) => boolean

/**
 * Creates an error visibility policy that can be shared across forms with different values.
 *
 * Use an inline `errorVisibility` callback instead when the policy needs
 * strongly typed access to the consuming form's `values`.
 *
 * @param visibility - Returns `true` to show the field's errors, or `false` to hide them.
 * @returns The policy to assign to a form or field's `errorVisibility` option.
 */
export function createErrorVisibility(
  visibility: (context: ReusableErrorVisibilityContext) => boolean,
): ReusableErrorVisibility {
  return visibility
}
