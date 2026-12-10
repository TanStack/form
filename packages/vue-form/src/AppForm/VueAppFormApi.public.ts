import type { PublicProps } from 'vue'
import type { VueComponentInstance } from '../vueTypes.lib'
import type { TanStackFormApi } from '../VueForm/formApiTypes.public'
import type { AnyVueFormComponentMap } from './componentMap.public'

export type AppFormComponent = new (
  props: PublicProps,
) => VueComponentInstance<{}, { default: {} }>

export type VueAppFormApi<
  TForm,
  TComponents extends AnyVueFormComponentMap,
> = TanStackFormApi<TForm, TComponents> & {
  AppForm: AppFormComponent
}
