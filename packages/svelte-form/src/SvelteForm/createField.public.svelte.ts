import { useSelector } from '@tanstack/svelte-store'
import { untrack } from 'svelte'
import { useFieldSubscription } from './fieldSubscriptions.lib.svelte.js'
import type {
  FieldApi,
  FieldApiOptions,
  FieldValidators,
  FormApi,
  ScopedErrorTypes,
  ToFieldError,
} from '@tanstack/form-core'
import type { AnyInternalFormApi } from '@tanstack/form-core/internals'

/**
 * Creates a reactive field API that tracks the field's value and meta.
 *
 * In array mode, the field tracks structural changes such as adding,
 * removing or moving items. Enable meta updates to react to changes in
 * the array field's errors or flags. Neither array setting tracks every
 * change to individual item values.
 *
 * @param options - A function that supplies the form and field options.
 * @param array - Set to `true` for array mode. Defaults to `false`.
 * @param subscribeToMeta - A getter that enables meta updates in array
 * mode when it returns `true`. By default it returns `false`.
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
export function createField<
  TFieldData,
  TFieldName,
  TFieldValue,
  const TFieldValidators extends FieldValidators<
    TFieldData,
    TFieldValue,
    TFormData,
    NoInfer<TSubmitMeta>
  >,
  TInheritedFieldError,
  TFormData,
  TFormError extends ScopedErrorTypes,
  TSubmitMeta = undefined,
>(
  options: () => FieldApiOptions<
    TFieldData,
    TFieldName,
    TFieldValue,
    TFieldValidators,
    TInheritedFieldError,
    TFormData,
    TFormError,
    NoInfer<TSubmitMeta>
  > & {
    form: AnyInternalFormApi & FormApi<TFormData, TFormError, TSubmitMeta>
  },
  array = false,
  subscribeToMeta = () => false,
): FieldApi<
  TFieldValue,
  ToFieldError<TFieldValidators, TInheritedFieldError>,
  FormApi<TFormData, TFormError, TSubmitMeta>
> {
  const initialForm = options().form
  const resetVersion = useSelector(initialForm._atoms.resetVersion)
  const fieldApi = $derived.by(() => {
    resetVersion.current
    const current = options()
    return current.form._getOrCreateFieldApi(
      {
        ...current,
        name: current.name,
      } as never,
      'field',
    )
  })

  $effect.pre(() => {
    fieldApi._update(options(), 'field')
  })

  $effect(() => {
    const field = fieldApi
    // Mount listeners and validators can read reactive state
    return untrack(() => field._register())
  })

  return useFieldSubscription(() => fieldApi, array, subscribeToMeta) as never
}
