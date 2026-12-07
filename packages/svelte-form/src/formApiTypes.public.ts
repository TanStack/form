import type { FormApi, FormState, ScopedErrorTypes } from '@tanstack/form-core'
import type { Component } from 'svelte'
import type { SvelteTanStackFormComponents } from './Components.public'
import type {
  AnySvelteFormComponentMap,
  DefaultSvelteFormComponentMap,
} from './AppForm/componentMap.public'

export interface SvelteFormSelectors<
  TFormData,
  TFormError extends ScopedErrorTypes,
> {
  useSelector: <TSelected = FormState<TFormData, TFormError>>(
    selector?: (state: FormState<TFormData, TFormError>) => TSelected,
  ) => { readonly current: TSelected }
}

type ExtendedFormApi<
  TFormData,
  TFormError extends ScopedErrorTypes,
  TFieldComponents extends Record<string, Component<any>>,
> = FormApi<TFormData, TFormError> &
  SvelteTanStackFormComponents<TFormData, TFormError, TFieldComponents> &
  SvelteFormSelectors<TFormData, TFormError>

export type TanStackFormApi<
  TFormData,
  TFormError extends ScopedErrorTypes,
  TComponents extends AnySvelteFormComponentMap = DefaultSvelteFormComponentMap,
> = unknown extends TComponents['formComponents']
  ? ExtendedFormApi<TFormData, TFormError, TComponents['fieldComponents']>
  : ExtendedFormApi<TFormData, TFormError, TComponents['fieldComponents']> &
      TComponents['formComponents']
