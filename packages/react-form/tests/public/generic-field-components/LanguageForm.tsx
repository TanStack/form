import React from 'react'
import { createFormHook, getFormHookHelpers } from '../../../src'
import type { ReactFormField } from '../../../src'

const { fieldComponent } = getFormHookHelpers()

function Choice<T extends string>({
  source,
  value,
}: {
  source: ReactFormField<T>
  value: T
}) {
  return (
    <button onClick={() => source.handleChange(value)}>Choose {value}</button>
  )
}

const AbstractLanguageChoice = fieldComponent.generic({
  component: Choice,
  replaceProperty: 'source',
})

class LanguageChoiceDefinition extends AbstractLanguageChoice {
  render: typeof this.component<this['value']> = this.component
}

const LanguageChoice = LanguageChoiceDefinition.createComponent()

function Current({ field }: { field: ReactFormField<'en' | 'fr'> }) {
  return <output>{field.value}</output>
}

const { useAppForm } = createFormHook({
  fieldComponents: {
    LanguageChoice,
    Current: fieldComponent.strict()({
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
          <field.Current />
        </>
      )}
    </form.Field>
  )
}
