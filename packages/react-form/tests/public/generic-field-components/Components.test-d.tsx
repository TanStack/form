import React from 'react'
import { getFormHookHelpers } from '../../../src'
import type { FormField, ReadonlyFormField } from '../../../src'

const { fieldComponent } = getFormHookHelpers()

function TextInput(props: { field: FormField<string>; label: string }) {
  return <label>{props.label}</label>
}

export const Text = fieldComponent.create({
  component: TextInput,
  replaceProperty: 'field',
})

interface SelectProps<T extends string> {
  source: FormField<T>
  choices: Array<NoInfer<T>>
}

export function SelectInput<T extends string>(props: SelectProps<T>) {
  return (
    <button
      onClick={() =>
        props.source.handleChange(props.choices[0] ?? props.source.value)
      }
    >
      {props.source.value}
    </button>
  )
}

class SelectDefinition extends fieldComponent.generic({
  component: SelectInput,
  replaceProperty: 'source',
}) {
  component = this.define(this.input<this['value']>)
}

export const Select = SelectDefinition.createComponent()

type PickerProps<T extends string> = {
  field: ReadonlyFormField<T>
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

interface OptionProps<TValue, Label, Meta> {
  options: ReadonlyArray<{ value: NoInfer<TValue>; label: Label }>
  meta: Meta
  renderLabel: (label: Label, meta: Meta) => string
}

interface OptionsInputProps<TValue, Label, Meta> extends OptionProps<
  TValue,
  Label,
  Meta
> {
  source: FormField<TValue>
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

class OptionsDefinition extends fieldComponent.generic({
  component: OptionsInput,
  replaceProperty: 'source',
}) {
  declare component: <Label, Meta>(
    props: OptionProps<this['value'], Label, Meta>,
  ) => React.ReactNode
}

export const Options = OptionsDefinition.createComponent()

class StringInputDefinition extends fieldComponent.generic({
  component: TextInput,
  replaceProperty: 'field',
}) {
  declare component: (props: { label: string }) => React.ReactNode
}
export const StringInput = StringInputDefinition.createComponent()

/** @public */
export type {
  SelectDefinition,
  PickDefinition,
  OptionsDefinition,
  StringInputDefinition,
}
