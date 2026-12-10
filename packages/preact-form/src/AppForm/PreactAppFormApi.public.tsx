import type { TanStackFormApi } from '../PreactForm/formApiTypes.public'
import type { FunctionComponent } from 'preact/compat'
import type { CrossVersionPreactNode } from '../preactTypes.public'
import type { AnyPreactFormComponentMap } from './componentMap.public'

export type AppFormComponent = FunctionComponent<{
  children: Exclude<CrossVersionPreactNode, Promise<any>>
}>

export type PreactAppFormApi<
  TForm,
  TComponents extends AnyPreactFormComponentMap,
> = TanStackFormApi<TForm, TComponents> & {
  AppForm: AppFormComponent
}
