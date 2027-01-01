import type { PublicProps } from 'vue'
import type { VueComponentInstance } from '../vueTypes.lib'
import type { InferredFormApi } from '../VueForm/formApiTypes.public'
import type { AnyVueFormComponentMap } from './componentMap.public'

export type AppFormComponent = new (
  props: PublicProps,
) => VueComponentInstance<{}, { default: {} }>

export type VueAppFormApi<
  TForm,
  TComponents extends AnyVueFormComponentMap,
> = InferredFormApi<TForm, TComponents> & {
  AppForm: AppFormComponent
}
