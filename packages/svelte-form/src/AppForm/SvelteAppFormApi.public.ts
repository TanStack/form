import type { Component, Snippet } from 'svelte'
import type { TanStackFormApi } from '../formApiTypes.public'
import type { AnySvelteFormComponentMap } from './componentMap.public'
import type { ScopedErrorTypes } from '@tanstack/form-core'

export type AppFormComponent = Component<{ children: Snippet }>

export type SvelteAppFormApi<
  TFormData,
  TFormError extends ScopedErrorTypes,
  TComponents extends AnySvelteFormComponentMap,
> = TanStackFormApi<TFormData, TFormError, TComponents> & {
  AppForm: AppFormComponent
}
