import type { FormApi, ScopedErrorTypes } from '@tanstack/form-core'
import type { FunctionComponent } from 'preact/compat'
import type { PreactTanStackFormComponents } from './Components.public'
import type { AnyPreactFormComponentMap } from '../AppForm/componentMap.public'

type ExtendedFormApi<
  TFormData,
  TFormError extends ScopedErrorTypes,
  TFieldComponents extends Record<string, FunctionComponent<any>>,
> = FormApi<TFormData, TFormError> &
  PreactTanStackFormComponents<TFormData, TFormError, TFieldComponents>

export type TanStackFormApi<
  TFormData,
  TFormError extends ScopedErrorTypes,
  TComponents extends AnyPreactFormComponentMap,
> = unknown extends TComponents['formComponents']
  ? ExtendedFormApi<TFormData, TFormError, TComponents['fieldComponents']>
  : ExtendedFormApi<TFormData, TFormError, TComponents['fieldComponents']> &
      TComponents['formComponents']
