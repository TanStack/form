import type { FormApi, ScopedErrorTypes } from '@tanstack/form-core'
import type { ReactTanStackFormComponents } from './Components.public'
import type {
  AnyReactFormComponentMap,
  ReactComponentTree,
} from '../AppForm/componentMap.public'

type ExtendedFormApi<
  TFormData,
  TFormError extends ScopedErrorTypes,
  TFieldComponents extends ReactComponentTree,
> = FormApi<TFormData, TFormError> &
  ReactTanStackFormComponents<TFormData, TFormError, TFieldComponents>

export type TanStackFormApi<
  TFormData,
  TFormError extends ScopedErrorTypes,
  TComponents extends AnyReactFormComponentMap,
> = unknown extends TComponents['formComponents']
  ? ExtendedFormApi<TFormData, TFormError, TComponents['fieldComponents']>
  : ExtendedFormApi<TFormData, TFormError, TComponents['fieldComponents']> &
      TComponents['formComponents']
