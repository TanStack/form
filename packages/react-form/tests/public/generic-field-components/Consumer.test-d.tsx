import React from 'react'
import { Options, Select } from './Components.test-d'
import { useAppForm } from './form.test-d'

type Values = {
  firstName: string
  language: 'en' | 'fr'
  other: 'de' | 'it'
  count: number
  nested: { language: 'en' | 'fr' }
  mixed: 'en' | number
  unknown: unknown
  unchecked: any
  nullable: string | null
}

const defaultValues: Values = {
  firstName: 'Ada',
  language: 'fr',
  other: 'de',
  count: 2,
  nested: { language: 'en' },
  mixed: 1,
  unknown: '',
  unchecked: '',
  nullable: null,
}

export function Consumer() {
  const form = useAppForm({ defaultValues })
  return (
    <>
      <form.Field name="firstName">
        {(field) => {
          void (<field.StringInput label="First name" />)
          // @ts-expect-error label is required
          void (<field.Text />)
          // @ts-expect-error label must be a string
          void (<field.Text label={1} />)
          return <field.Text label="First name" />
        }}
      </form.Field>
      <form.Field name="language">
        {(field) => {
          void (
            <field.Options
              options={[{ value: 'fr', label: { text: 'French' } }]}
              meta={{ count: 2 }}
              renderLabel={(label, meta) => {
                // @ts-expect-error metadata is inferred separately from the label
                void meta.text
                meta.count.toFixed()
                // @ts-expect-error the inferred label has no flag
                void label.flag
                return label.text
              }}
            />
          )
          void (
            <field.Options
              // @ts-expect-error the field only accepts en and fr
              options={[{ value: 'de', label: 42 }]}
              meta="currency"
              renderLabel={(label, meta) =>
                meta.toUpperCase() + label.toFixed()
              }
            />
          )
          void (
            <field.Options
              // @ts-expect-error the wrapper supplies only the configured source prop
              source={field}
              options={[{ value: 'fr', label: 42 }]}
              meta="language"
              renderLabel={(label, meta) => meta + label}
            />
          )
          void (
            <Options
              source={field}
              options={[{ value: 'fr', label: 42 }]}
              meta="language"
              renderLabel={(label, meta) =>
                meta.toUpperCase() + label.toFixed()
              }
            />
          )
          // prettier-ignore
          // @ts-expect-error direct usage still checks the field's union
          void (<Options source={field} options={[{ value: 'de', label: 42 }]} meta="language" renderLabel={() => ''} />)
          void (<Select source={field} choices={['fr']} />)
          // @ts-expect-error direct usage requires source
          void (<Select choices={['fr']} />)
          // @ts-expect-error source limits the available choices
          void (<Select source={field} choices={['de']} />)
          const value: 'en' | 'fr' = field.value
          // @ts-expect-error the original input can write any string
          void field.StringInput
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
          // @ts-expect-error Options only supports strings
          void field.Options
          // @ts-expect-error Select only supports strings
          return <field.Select choices={[]} />
        }}
      </form.Field>
      <form.Field name="unknown">
        {(field) => {
          // @ts-expect-error unknown does not satisfy the string constraint
          void field.Select
          return null
        }}
      </form.Field>
      <form.Field name="unchecked">
        {(field) => <field.Select choices={['en']} />}
      </form.Field>
      <form.Field name="nullable">
        {(field) => {
          // @ts-expect-error the string constraint excludes null
          void field.Select
          return null
        }}
      </form.Field>
      <form.Field name="mixed">
        {(field) => {
          // @ts-expect-error the renderer cannot accept the numeric part of the union
          void field.Options
          // @ts-expect-error the entire union must be supported
          return <field.Select choices={[]} />
        }}
      </form.Field>
    </>
  )
}
