import type { FormApi, ScopedErrorTypes } from '@tanstack/form-core'
import type { FunctionComponent } from 'preact/compat'
import type { PreactTanStackFormComponents } from './Components.public'
import type { AnyPreactFormComponentMap } from '../AppForm/componentMap.public'

type ExtendedFormApi<
  TFormData,
  TFormError extends ScopedErrorTypes,
  TFieldComponents extends Record<string, FunctionComponent<any>>,
  TSubmitMeta = undefined,
> = FormApi<TFormData, TFormError, TSubmitMeta> &
  PreactTanStackFormComponents<
    TFormData,
    TFormError,
    TFieldComponents,
    TSubmitMeta
  >

export type TanStackFormApi<
  TFormData,
  TFormError extends ScopedErrorTypes,
  TComponents extends AnyPreactFormComponentMap,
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
