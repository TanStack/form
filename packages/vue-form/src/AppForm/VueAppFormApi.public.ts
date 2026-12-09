import type { ScopedErrorTypes } from '@tanstack/form-core'
import type { PublicProps } from 'vue'
import type { VueComponentInstance } from '../vueTypes.lib'
import type { TanStackFormApi } from '../VueForm/formApiTypes.public'
import type { AnyVueFormComponentMap } from './componentMap.public'

export type AppFormComponent = new (
  props: PublicProps,
) => VueComponentInstance<{}, { default: {} }>

export type VueAppFormApi<
  TFormData,
  TFormError extends ScopedErrorTypes,
  TComponents extends AnyVueFormComponentMap,
  TSubmitMeta = undefined,
> = TanStackFormApi<TFormData, TFormError, TComponents, TSubmitMeta> & {
  AppForm: AppFormComponent
}
