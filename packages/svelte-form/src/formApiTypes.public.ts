import type { FormState, ScopedErrorTypes } from '@tanstack/form-core'
import type {
  FormDataOf,
  FormErrorTypesOf,
} from '@tanstack/form-core/internals'
import type { Component } from 'svelte'
import type { SvelteTanStackFormComponents } from './Components.public.js'
import type {
  AnySvelteFormComponentMap,
  DefaultSvelteFormComponentMap,
} from './AppForm/componentMap.public.js'

export interface SvelteFormSelectors<
  TFormData,
  TFormError extends ScopedErrorTypes,
> {
  useSelector: <TSelected = FormState<TFormData, TFormError>>(
    selector?: (state: FormState<TFormData, TFormError>) => TSelected,
  ) => { readonly current: TSelected }
}

type ExtendedFormApi<
  TForm,
  TFieldComponents extends Record<string, Component<any>>,
> = TForm &
  SvelteTanStackFormComponents<TForm, TFieldComponents> &
  SvelteFormSelectors<FormDataOf<TForm>, FormErrorTypesOf<TForm>>

export type TanStackFormApi<
  TForm,
  TComponents extends AnySvelteFormComponentMap = DefaultSvelteFormComponentMap,
> = unknown extends TComponents['formComponents']
  ? ExtendedFormApi<TForm, TComponents['fieldComponents']>
  : ExtendedFormApi<TForm, TComponents['fieldComponents']> &
      TComponents['formComponents']
