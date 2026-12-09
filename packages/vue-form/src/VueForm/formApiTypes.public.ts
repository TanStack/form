import type { FormApi, ScopedErrorTypes } from '@tanstack/form-core'
import type { Component } from 'vue'
import type { VueTanStackFormComponents } from './Components.public'
import type {
  AnyVueFormComponentMap,
  DefaultVueFormComponentMap,
} from '../AppForm/componentMap.public'

type ExtendedFormApi<
  TFormData,
  TFormError extends ScopedErrorTypes,
  TFieldComponents extends Record<string, Component>,
  TSubmitMeta = undefined,
> = FormApi<TFormData, TFormError, TSubmitMeta> &
  VueTanStackFormComponents<
    TFormData,
    TFormError,
    TFieldComponents,
    TSubmitMeta
  >

export type TanStackFormApi<
  TFormData,
  TFormError extends ScopedErrorTypes,
  TComponents extends AnyVueFormComponentMap = DefaultVueFormComponentMap,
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
