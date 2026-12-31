import type { ParentComponent } from 'solid-js'
import type { InferredFormApi } from '../formApiTypes.public'
import type { AnySolidFormComponentMap } from './componentMap.public'

export type AppFormComponent = ParentComponent

export type SolidAppFormApi<
  TForm,
  TComponents extends AnySolidFormComponentMap,
> = InferredFormApi<TForm, TComponents> & {
  AppForm: AppFormComponent
}
