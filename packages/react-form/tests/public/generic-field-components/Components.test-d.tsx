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

interface SelectProps<T extends string> {
  source: ReactFormField<T>
  choices: Array<NoInfer<T>>
}

export function SelectInput<T extends string>(props: SelectProps<T>) {
  return <span>{props.source.value}</span>
}

class SelectDefinition extends fieldComponent.generic({
  component: SelectInput,
  replaceProperty: 'source',
}) {
  component = this.define(this.input<this['value']>)
}

export const Select = SelectDefinition.createComponent()

type PickerProps<T extends string> = {
  field: ReactFormField<T>
  onPick: (value: T) => void
}

function Picker<T extends string>(props: PickerProps<T>) {
  return <button onClick={() => props.onPick(props.field.value)} />
}

class PickDefinition extends fieldComponent.generic({
  component: Picker,
  replaceProperty: 'field',
}) {
  component = this.define(this.input<this['value']>)
}

export const Pick = PickDefinition.createComponent()
export type { SelectDefinition, PickDefinition }

interface OptionProps<TValue, Label, Meta> {
  options: ReadonlyArray<{ value: NoInfer<TValue>; label: Label }>
  meta: Meta
  renderLabel: (label: Label, meta: Meta) => string
}

export interface OptionsInputProps<TValue, Label, Meta> extends OptionProps<
  TValue,
  Label,
  Meta
> {
  source: ReactFormField<TValue>
}

function OptionsInput<TValue extends string, Label, Meta>(
  props: OptionsInputProps<TValue, Label, Meta>,
) {
  return (
    <>
      {props.options.map(({ value, label }) => (
        <button key={value} onClick={() => props.source.handleChange(value)}>
          {props.renderLabel(label, props.meta)}
        </button>
      ))}
    </>
  )
}

export class OptionsDefinition extends fieldComponent.generic({
  component: OptionsInput,
  replaceProperty: 'source',
}) {
  declare component: <Label, Meta>(
    props: OptionProps<this['value'], Label, Meta>,
  ) => React.ReactNode
}

export const Options = OptionsDefinition.createComponent()

export class StringInputDefinition extends fieldComponent.generic({
  component: TextInput,
  replaceProperty: 'field',
}) {
  declare component: (props: { label: string }) => React.ReactNode
}
export const StringInput = StringInputDefinition.createComponent()
