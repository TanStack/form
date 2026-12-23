import { createFormHook, getFormHookHelpers } from '@tanstack/svelte-form'
import SubscribeButton from '../components/SubscribeButton.svelte'
import TextField from '../components/TextField.svelte'

const { fieldComponent, formComponent } = getFormHookHelpers()

const AppTextField = fieldComponent.strict()({
  component: TextField,
  replaceProperty: 'field',
})

const AppSubscribeButton = formComponent.create({
  component: SubscribeButton,
  replaceProperty: 'form',
})

export const { appFormOptions, defineAppFieldGroup, createAppForm } =
  createFormHook({
    fieldComponents: { TextField: AppTextField },
    formComponents: { SubscribeButton: AppSubscribeButton },
  })
