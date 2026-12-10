import type { ReactTanStackFormComponents } from './Components.public'
import type {
  AnyReactFormComponentMap,
  ReactComponentTree,
} from '../AppForm/componentMap.public'

type ExtendedFormApi<
  TForm,
  TFieldComponents extends ReactComponentTree,
> = TForm & ReactTanStackFormComponents<TForm, TFieldComponents>

export type TanStackFormApi<
  TForm,
  TComponents extends AnyReactFormComponentMap,
> = unknown extends TComponents['formComponents']
  ? ExtendedFormApi<TForm, TComponents['fieldComponents']>
  : ExtendedFormApi<TForm, TComponents['fieldComponents']> &
      TComponents['formComponents']
