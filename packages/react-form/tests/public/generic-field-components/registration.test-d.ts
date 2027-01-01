import { createFormHook, getFormHookHelpers } from '../../../src'
import { SelectInput } from './Components.test-d'
import type { FormField } from '../../../src'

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

declare function Input<T>(props: { field: FormField<T> }): null

// @ts-expect-error even a prop named field requires explicit configuration
fieldComponent.generic(Input)
// @ts-expect-error replaceProperty is required
fieldComponent.generic({ component: Input })

interface MistypedProps<TValue extends string> {
  field: FormField<string>
  options: ReadonlyArray<NoInfer<TValue>>
}

declare function MistypedSelect<TValue extends string>(
  props: MistypedProps<TValue>,
): null

class MistypedDefinition extends fieldComponent.generic({
  component: MistypedSelect,
  replaceProperty: 'field',
}) {
  component = this.define(this.input<this['value']>)
}

// @ts-expect-error options specialize to the field value but field stays string
MistypedDefinition.createComponent()

interface BaseProps<TValue, Label> {
  options: ReadonlyArray<{ value: TValue; label: Label }>
  renderLabel: (label: Label) => string
}

interface MistypedOptionsProps<TValue, Label> extends BaseProps<
  NoInfer<TValue>,
  Label
> {
  source: FormField<string>
}

declare function MistypedOptions<TValue extends string, Label>(
  props: MistypedOptionsProps<TValue, Label>,
): null

class MistypedOptionsDefinition extends fieldComponent.generic({
  component: MistypedOptions,
  replaceProperty: 'source',
}) {
  declare component: <Label>(props: BaseProps<this['value'], Label>) => null
}

// @ts-expect-error the injected source must accept the specialized field
MistypedOptionsDefinition.createComponent()

declare function Profile<T extends string>(props: {
  field: FormField<T> & { form: { state: { values: { name: string } } } }
}): null

fieldComponent.generic({
  component: Profile,
  // @ts-expect-error A generic component cannot require a specific form owner.
  replaceProperty: 'field',
})
