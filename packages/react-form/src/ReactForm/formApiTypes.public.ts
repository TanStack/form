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
  TSubmitMeta = undefined,
> = FormApi<TFormData, TFormError, TSubmitMeta> &
  ReactTanStackFormComponents<
    TFormData,
    TFormError,
    TFieldComponents,
    TSubmitMeta
  >

export type TanStackFormApi<
  TFormData,
  TFormError extends ScopedErrorTypes,
  TComponents extends AnyReactFormComponentMap,
  TSubmitMeta = undefined,
> = unknown extends TComponents['formComponents']
  ? ExtendedFormApi<
      TFormData,
      TFormError,
      TComponents['fieldComponents'],
      TSubmitMeta
    >
  : ExtendedFormApi<
      TFormData,
      TFormError,
      TComponents['fieldComponents'],
      TSubmitMeta
    > &
      TComponents['formComponents']
