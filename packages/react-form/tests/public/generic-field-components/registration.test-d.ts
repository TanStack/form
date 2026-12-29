import { createFormHook, getFormHookHelpers } from '../../../src'
import { SelectInput } from './Components.test-d'

const { fieldComponent } = getFormHookHelpers()

fieldComponent.generic({
  component: SelectInput,
  // @ts-expect-error choices is not a field
  replaceProperty: 'choices',
})
fieldComponent.generic({
  component: SelectInput,
  // @ts-expect-error unknown prop
  replaceProperty: 'unknown',
})

const AbstractSelect = fieldComponent.generic({
  component: SelectInput,
  replaceProperty: 'source',
})

// @ts-expect-error the subclass must implement component
class Incomplete extends AbstractSelect {}

createFormHook({
  // @ts-expect-error register the component returned by createComponent()
  fieldComponents: { AbstractSelect },
})

// @ts-expect-error createComponent requires a concrete class
AbstractSelect.createComponent()
