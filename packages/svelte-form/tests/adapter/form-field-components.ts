import { getFormHookHelpers } from '../../src/index.js'
import { appForm } from './app-form.svelte.js'
import NumberFieldComponent from './NumberField.svelte'

const { fieldComponent } = getFormHookHelpers()

export const NumberField = fieldComponent.strict()({
  component: NumberFieldComponent,
  replaceProperty: 'field',
})

export const sharedOptions = appForm.appFormOptions({
  defaultValues: { age: 41 },
  fieldComponents: { NumberField },
})
