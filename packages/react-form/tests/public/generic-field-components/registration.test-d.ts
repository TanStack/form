import { createFormHook, getFormHookHelpers } from '../../../src'
import { SelectInput } from './Components.test-d'
import type { ReactFormField } from '../../../src'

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

declare function Input<T>(props: { field: ReactFormField<T> }): null

// @ts-expect-error even a prop named field requires explicit configuration
fieldComponent.generic(Input)
// @ts-expect-error replaceProperty is required
fieldComponent.generic({ component: Input })

interface MistypedProps<TValue extends string> {
  field: ReactFormField<string>
  options: ReadonlyArray<NoInfer<TValue>>
}

declare function MistypedSelect<TValue extends string>(
  props: MistypedProps<TValue>,
): null

class MistypedDefinition extends fieldComponent.generic({
  component: MistypedSelect,
  replaceProperty: 'field',
}) {
  declare component: typeof this.input<this['value']>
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
  source: ReactFormField<string>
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
