import type { SvelteTanStackFormComponents } from './Components.public.js'
import type {
  AnySvelteFormComponentMap,
  DefaultSvelteFormComponentMap,
  SvelteComponentTree,
} from '../AppForm/componentMap.public.js'

type ExtendedFormApi<
  TForm,
  TFieldComponents extends SvelteComponentTree,
> = TForm & SvelteTanStackFormComponents<TForm, TFieldComponents>

export type TanStackFormApi<
  TForm,
  TComponents extends AnySvelteFormComponentMap = DefaultSvelteFormComponentMap,
> = unknown extends TComponents['formComponents']
  ? ExtendedFormApi<TForm, TComponents['fieldComponents']>
  : ExtendedFormApi<TForm, TComponents['fieldComponents']> &
      TComponents['formComponents']
