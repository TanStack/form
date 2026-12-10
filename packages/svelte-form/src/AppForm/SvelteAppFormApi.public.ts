import type { Component, Snippet } from 'svelte'
import type { TanStackFormApi } from '../formApiTypes.public'
import type { AnySvelteFormComponentMap } from './componentMap.public'

export type AppFormComponent = Component<{ children: Snippet }>

export type SvelteAppFormApi<
  TForm,
  TComponents extends AnySvelteFormComponentMap,
> = TanStackFormApi<TForm, TComponents> & {
  AppForm: AppFormComponent
}
