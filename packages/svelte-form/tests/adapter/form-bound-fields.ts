import { getFormHookHelpers } from '../../src/index.js'
import { appForm } from './app-form.svelte.js'
import ErrorsFieldComponent from './ErrorsField.svelte'
import GuestFieldsImpl from './GuestFieldsImpl.svelte'

const { fieldComponent } = getFormHookHelpers()

export const ErrorsField = fieldComponent.loose()({
  component: ErrorsFieldComponent,
  replaceProperty: 'field',
})

export const guestFieldGroup = appForm.defineAppFieldGroup(({ strict }) => ({
  name: strict<string>(),
}))
export const GuestFields = guestFieldGroup.bindComponent(
  GuestFieldsImpl,
  'fields',
)
