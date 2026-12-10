import type { FormApi, ScopedErrorTypes } from '@tanstack/form-core'
import type { Component } from 'solid-js'
import type { SolidTanStackFormComponents } from './Components.public'
import type {
  AnySolidFormComponentMap,
  DefaultSolidFormComponentMap,
} from './AppForm/componentMap.public'

type ExtendedFormApi<
  TFormData,
  TFormError extends ScopedErrorTypes,
  TFieldComponents extends Record<string, Component<any>>,
  TSubmitMeta = undefined,
> = FormApi<TFormData, TFormError, TSubmitMeta> &
  SolidTanStackFormComponents<
    TFormData,
    TFormError,
    TFieldComponents,
    TSubmitMeta
  >

export type TanStackFormApi<
  TFormData,
  TFormError extends ScopedErrorTypes,
  TComponents extends AnySolidFormComponentMap = DefaultSolidFormComponentMap,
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
