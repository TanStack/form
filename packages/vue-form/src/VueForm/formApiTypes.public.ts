import type { Component } from 'vue'
import type { VueTanStackFormComponents } from './Components.public'
import type {
  AnyVueFormComponentMap,
  DefaultVueFormComponentMap,
} from '../AppForm/componentMap.public'

type ExtendedFormApi<
  TForm,
  TFieldComponents extends Record<string, Component>,
> = TForm & VueTanStackFormComponents<TForm, TFieldComponents>

export type TanStackFormApi<
  TForm,
  TComponents extends AnyVueFormComponentMap = DefaultVueFormComponentMap,
> = unknown extends TComponents['formComponents']
  ? ExtendedFormApi<TForm, TComponents['fieldComponents']>
  : ExtendedFormApi<TForm, TComponents['fieldComponents']> &
      TComponents['formComponents']
