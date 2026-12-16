import type { FormDataOf } from '@tanstack/form-core/internals'
import type { SvelteTanStackFormComponents } from './Components.public'
import type {
  AnySvelteFormComponentMap,
  DefaultSvelteFormComponentMap,
  SvelteComponentTree,
} from './AppForm/componentMap.public'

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
