import { formOptions } from '@tanstack/form-core'
import { createInternalForm } from '../createForm.svelte.js'
import { defineFieldGroup } from '../FieldGroup/withFields.public.js'
import { createAppFormInitializer } from './initializeAppForm.lib.js'
import { useFormContext } from './contexts.lib.js'
import type {
  AppFormHookResult,
  CreateFormHookOptions,
  UseAppFormHook,
} from './createFormHookTypes.public.js'
import type { Component } from 'svelte'
import type { AnyFormOptions, FormOptions } from '@tanstack/form-core'

export function createFormHook<
  const TFormComponents extends Record<string, Component<any>>,
  const TFieldComponents extends Record<string, Component<any>>,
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
    useFormContext: useFormContext as never,
    appFormOptions: formOptions as never,
    defineAppFieldGroup: defineFieldGroup as never,
    useAppForm,
  }
}
