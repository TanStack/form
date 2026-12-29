import React from 'react'
import { getFormHookHelpers } from '../../../src'
import type { ReactFormField } from '../../../src'

const { fieldComponent } = getFormHookHelpers()

function TextInput(props: { field: ReactFormField<string>; label: string }) {
  return <label>{props.label}</label>
}

export const Text = fieldComponent.strict()({
  component: TextInput,
  replaceProperty: 'field',
})

export function SelectInput<T extends string>(props: {
  source: ReactFormField<T>
  choices: Array<NoInfer<T>>
}) {
  return <span>{props.source.value}</span>
}

class SelectDefinition extends fieldComponent.generic({
  component: SelectInput,
  replaceProperty: 'source',
}) {
  declare component: typeof this.input<this['value']>
}

export const Select = SelectDefinition.createComponent()

function Picker<T extends string>(props: {
  field: ReactFormField<T>
  onPick: (value: T) => void
}) {
  return <button onClick={() => props.onPick(props.field.value)} />
}

class PickDefinition extends fieldComponent.generic({
  component: Picker,
  replaceProperty: 'field',
}) {
  declare component: typeof Picker<this['value']>
}

export const Pick = PickDefinition.createComponent()
export type { SelectDefinition, PickDefinition }
