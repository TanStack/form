import type { ParentComponent } from 'solid-js'
import type { TanStackFormApi } from '../formApiTypes.public'
import type { AnySolidFormComponentMap } from './componentMap.public'

export type AppFormComponent = ParentComponent

export type SolidAppFormApi<
  TForm,
  TComponents extends AnySolidFormComponentMap,
> = TanStackFormApi<TForm, TComponents> & {
  AppForm: AppFormComponent
}
