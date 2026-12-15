import { getFormHookHelpers } from '../../src/index.js'
import ChoiceFieldComponent from './ChoiceField.svelte'

const { fieldComponent } = getFormHookHelpers()

// Loose: it fits every string field, and its options check the value of each.
export const ChoiceField = fieldComponent.loose()({
  component: ChoiceFieldComponent,
  replaceProperty: 'field',
})
