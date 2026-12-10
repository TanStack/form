import type { Component } from 'solid-js'
import type { SolidTanStackFormComponents } from './Components.public'
import type {
  AnySolidFormComponentMap,
  DefaultSolidFormComponentMap,
} from './AppForm/componentMap.public'

type ExtendedFormApi<
  TForm,
  TFieldComponents extends Record<string, Component<any>>,
> = TForm & SolidTanStackFormComponents<TForm, TFieldComponents>

export type TanStackFormApi<
  TForm,
  TComponents extends AnySolidFormComponentMap = DefaultSolidFormComponentMap,
> = unknown extends TComponents['formComponents']
  ? ExtendedFormApi<TForm, TComponents['fieldComponents']>
  : ExtendedFormApi<TForm, TComponents['fieldComponents']> &
      TComponents['formComponents']
