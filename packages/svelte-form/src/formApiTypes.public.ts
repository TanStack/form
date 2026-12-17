import type { FormState, ScopedErrorTypes } from '@tanstack/form-core'
import type {
  FormDataOf,
  FormErrorTypesOf,
} from '@tanstack/form-core/internals'
import type { SvelteTanStackFormComponents } from './Components.public'
import type { FormFieldComponents } from './FormFieldComponents.public'
import type {
  AnySvelteFormComponentMap,
  DefaultSvelteFormComponentMap,
  SvelteComponentTree,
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
  TForm,
  TFieldComponents extends SvelteComponentTree,
> = TForm &
  SvelteTanStackFormComponents<TForm, TFieldComponents> &
  SvelteFormSelectors<FormDataOf<TForm>, FormErrorTypesOf<TForm>>

type ExtendedAppFormApi<
  TForm,
  TComponents extends AnySvelteFormComponentMap,
> = unknown extends TComponents['formComponents']
  ? ExtendedFormApi<TForm, TComponents['fieldComponents']>
  : ExtendedFormApi<TForm, TComponents['fieldComponents']> &
      TComponents['formComponents']

export type TanStackFormApi<
  TForm,
  TComponents extends AnySvelteFormComponentMap = DefaultSvelteFormComponentMap,
> = ExtendedAppFormApi<TForm, TComponents> &
  FormFieldComponents<
    FormDataOf<TForm>,
    FormDataOf<TForm>,
    TComponents['fieldComponents'],
    ExtendedAppFormApi<TForm, TComponents>
  >
