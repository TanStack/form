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
  TSubmitMeta = undefined,
> = FormApi<TFormData, TFormError, TSubmitMeta> &
  SvelteTanStackFormComponents<
    TFormData,
    TFormError,
    TFieldComponents,
    TSubmitMeta
  > &
  SvelteFormSelectors<TFormData, TFormError>

export type TanStackFormApi<
  TFormData,
  TFormError extends ScopedErrorTypes,
  TComponents extends AnySvelteFormComponentMap = DefaultSvelteFormComponentMap,
  TSubmitMeta = undefined,
> = unknown extends TComponents['formComponents']
  ? ExtendedFormApi<
      TFormData,
      TFormError,
      TComponents['fieldComponents'],
      TSubmitMeta
    >
  : ExtendedFormApi<
      TFormData,
      TFormError,
      TComponents['fieldComponents'],
      TSubmitMeta
    > &
      TComponents['formComponents']
