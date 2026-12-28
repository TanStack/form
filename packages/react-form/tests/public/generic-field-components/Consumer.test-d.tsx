import React from 'react'
import { Select } from './Components.test-d'
import { useAppForm } from './form.test-d'

type Values = {
  firstName: string
  language: 'en' | 'fr'
  other: 'de' | 'it'
  count: number
  nested: { language: 'en' | 'fr' }
  mixed: 'en' | number
}

const defaultValues: Values = {
  firstName: 'Ada',
  language: 'fr',
  other: 'de',
  count: 2,
  nested: { language: 'en' },
  mixed: 1,
}

export function Consumer() {
  const form = useAppForm({ defaultValues })
  return (
    <>
      <form.Field name="firstName">
        {(field) => {
          // @ts-expect-error label is required
          void (<field.Text />)
          // @ts-expect-error label must be a string
          void (<field.Text label={1} />)
          return <field.Text label="First name" />
        }}
      </form.Field>
      <form.Field name="language">
        {(field) => {
          void (<Select source={field} choices={['fr']} />)
          // @ts-expect-error direct usage requires source
          void (<Select choices={['fr']} />)
          // @ts-expect-error source limits the available choices
          void (<Select source={field} choices={['de']} />)
          const value: 'en' | 'fr' = field.value
          // @ts-expect-error Text can write any string
          void field.Text
          // @ts-expect-error 'de' belongs to the other field
          void (<field.Select choices={['de']} />)
          // @ts-expect-error the field supplies source
          void (<field.Select source={field} choices={['en']} />)
          return <field.Select choices={['en', value]} />
        }}
      </form.Field>
      <form.Field name="other">
        {(field) => {
          // @ts-expect-error the first field's union must not leak here
          void (<field.Select choices={['en']} />)
          return <field.Select choices={['it']} />
        }}
      </form.Field>
      <form.Field name="nested.language">
        {(field) => (
          <field.Pick
            onPick={(value) => {
              const language: 'en' | 'fr' = value
              // @ts-expect-error the callback receives both possible languages
              const english: 'en' = value
            }}
          />
        )}
      </form.Field>
      <form.Field name="count">
        {(field) => {
          // @ts-expect-error Select only supports strings
          return <field.Select choices={[]} />
        }}
      </form.Field>
      <form.Field name="mixed">
        {(field) => {
          // @ts-expect-error the entire union must be supported
          return <field.Select choices={[]} />
        }}
      </form.Field>
    </>
  )
}
