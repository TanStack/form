import { getFormHookHelpers } from '../../src/index.js'
import ErrorsFieldComponent from './ErrorsField.svelte'

const { fieldComponent } = getFormHookHelpers()

export const ErrorsField = fieldComponent.loose()({
  component: ErrorsFieldComponent,
  replaceProperty: 'field',
})
