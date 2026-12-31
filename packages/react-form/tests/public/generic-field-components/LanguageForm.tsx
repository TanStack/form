import React from 'react'
import { createFormHook, getFormHookHelpers, useForm } from '../../../src'
import type { FormField, ReadonlyFormField } from '../../../src'

const { fieldComponent } = getFormHookHelpers()

function Choice<T extends string>({
  source,
  value,
}: {
  source: FormField<T>
  value: T
}) {
  return (
    <button onClick={() => source.handleChange(value)}>Choose {value}</button>
  )
}

class LanguageChoiceDefinition extends fieldComponent.generic({
  component: Choice,
  replaceProperty: 'source',
}) {
  component = this.define(this.input<this['value']>)
}

const LanguageChoice = LanguageChoiceDefinition.createComponent()

interface LabeledChoiceProps<TValue, Label> {
  value: TValue
  label: Label
  renderLabel: (label: Label) => string
}

interface LabeledChoiceInputProps<TValue, Label> extends LabeledChoiceProps<
  TValue,
  Label
> {
  field: FormField<TValue>
}

function LabeledChoiceInput<TValue extends string, Label>(
  props: LabeledChoiceInputProps<TValue, Label>,
) {
  return (
    <button onClick={() => props.field.handleChange(props.value)}>
      {props.renderLabel(props.label)} ({props.field.value})
    </button>
  )
}

class LabeledChoiceDefinition extends fieldComponent.generic({
  component: LabeledChoiceInput,
  replaceProperty: 'field',
}) {
  declare component: <Label>(
    props: LabeledChoiceProps<this['value'], Label>,
  ) => React.ReactNode
}

const LabeledChoice = LabeledChoiceDefinition.createComponent()

export function StandaloneChoice() {
  const form = useForm({ defaultValues: { language: 'fr' } })
  return (
    <form.Field name="language">
      {(field) => (
        <LabeledChoice
          field={field}
          value="en"
          label="English"
          renderLabel={(label) => label.toUpperCase()}
        />
      )}
    </form.Field>
  )
}

function Current({ field }: { field: ReadonlyFormField<'en' | 'fr'> }) {
  return <output>{field.value}</output>
}

const { useAppForm } = createFormHook({
  fieldComponents: {
    LanguageChoice: React.memo(LanguageChoice),
    LabeledChoice,
    Current: fieldComponent.create({
      component: Current,
      replaceProperty: 'field',
    }),
  },
})

export function LanguageForm() {
  const defaultValues: { language: 'en' | 'fr' } = { language: 'en' }
  const form = useAppForm({ defaultValues })
  return (
    <form.Field name="language">
      {(field) => (
        <>
          <field.LanguageChoice value="fr" />
          <LanguageChoice source={field} value="en" />
          <field.LabeledChoice
            value="fr"
            label={{ text: 'French' }}
            renderLabel={(label) => label.text}
          />
          <field.Current />
        </>
      )}
    </form.Field>
  )
}
