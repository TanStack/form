import {
  createInternalForm,
  initializeForm,
} from './SvelteFormApi.lib.svelte.js'
import type {
  AnyFormOptions,
  FormApi,
  FormOptions,
  GetFormErrorTypes,
} from '@tanstack/form-core'
import type { TanStackFormApi } from './formApiTypes.public.js'
import type { DefaultSvelteFormComponentMap } from '../AppForm/componentMap.public.js'

/**
 * The signature of `createForm`. The returned form infers error types from
 * validators and `onSubmit`. Omitting `onSubmit` adds no submission errors
 * to the type.
 *
 * @typeParam TFormData - Library-managed. Do not specify explicitly.
 * @typeParam TValidatorConfig - Library-managed. Do not specify explicitly.
 * @typeParam TValidators - Library-managed. Do not specify explicitly.
 * @typeParam TSubmitReturn - Library-managed. Do not specify explicitly.
 * @typeParam TSubmitMeta - Library-managed. Do not specify explicitly.
 */
export type CreateForm = <
  TFormData,
  const TValidatorConfig extends unknown[],
  TValidators,
  // void lets omitted onSubmit resolve to no error type
  TSubmitReturn = void,
  TSubmitMeta = undefined,
>(
  options: () => FormOptions<
    TFormData,
    TValidatorConfig,
    TValidators,
    TSubmitReturn,
    unknown,
    TSubmitMeta
  >,
) => TanStackFormApi<
  FormApi<
    TFormData,
    GetFormErrorTypes<TValidators, TSubmitReturn>,
    TSubmitMeta
  >,
  DefaultSvelteFormComponentMap
>

function createFormImpl(options: () => AnyFormOptions) {
  return createInternalForm(options, initializeForm)
}

/**
 * Creates a Svelte form whose instance and lifecycle are owned by the current
 * component.
 *
 * Pass an options function. `defaultValues` establish the initial state and
 * inferred form value type, while reactive values read by the function update
 * the same form instance when they change.
 *
 * Call this during component initialization. The form mounts with the
 * component and is cleaned up when the component unmounts.
 *
 * @example
 * ```ts
 * const form = createForm(() => ({
 *   defaultValues: { name: '' },
 *   onSubmit: ({ value }) => saveProfile(value),
 * }))
 * ```
 *
 * @returns The Svelte form API with typed field, subscription, and form-group
 * components attached.
 */
export const createForm = createFormImpl as never as CreateForm
