import { formOptions } from '@tanstack/form-core'
import { createInternalForm } from '../createForm.svelte.js'
import { defineFieldGroup } from '../FieldGroup/withFields.public.js'
import { createAppFormInitializer } from './initializeAppForm.lib.js'
import type {
  AppFormHookResult,
  CreateFormHookOptions,
  UseAppFormHook,
} from './createFormHookTypes.public.js'
import type {
  SvelteComponentTree,
  SvelteFormComponents,
} from './componentMap.public.js'
import type { AnyFormOptions } from '@tanstack/form-core'

export function createFormHook<
  const TFormComponents extends SvelteFormComponents = Record<never, never>,
  const TFieldComponents extends SvelteComponentTree = Record<never, never>,
>(
  createOptions: CreateFormHookOptions<TFormComponents, TFieldComponents>,
): AppFormHookResult<{
  formComponents: TFormComponents
  fieldComponents: TFieldComponents
}> {
  const initializeAppForm = createAppFormInitializer(createOptions)

  function useExtendedForm(options: () => AnyFormOptions) {
    return createInternalForm(options, initializeAppForm)
  }
  const useAppForm = useExtendedForm as never as UseAppFormHook<{
    formComponents: TFormComponents
    fieldComponents: TFieldComponents
  }>

  return {
    appFormOptions: formOptions as never,
    defineAppFieldGroup: defineFieldGroup as never,
    useAppForm,
  }
}
