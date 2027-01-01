import type { FieldComponentTree } from '../AppForm/helpers/fieldComponent.lib'
import type { ReactTanStackFormComponents } from './Components.public'
import type { AnyReactFormComponentMap } from '../AppForm/componentMap.public'

type ExtendedFormApi<
  TForm,
  TFieldComponents extends FieldComponentTree,
> = TForm & ReactTanStackFormComponents<TForm, TFieldComponents>

export type InferredFormApi<
  TForm,
  TComponents extends AnyReactFormComponentMap,
> = unknown extends TComponents['formComponents']
  ? ExtendedFormApi<TForm, TComponents['fieldComponents']>
  : ExtendedFormApi<TForm, TComponents['fieldComponents']> &
      TComponents['formComponents']
