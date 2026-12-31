import React from 'react'
import { createFormHook, getFormHookHelpers } from '../../../src'
import type { FormField, ReadonlyFormField } from '../../../src'

type InputProps = { field: FormField<string> }

function NameInput({ field }: InputProps) {
  return (
    <input
      aria-label="Name"
      value={field.value}
      onChange={(event) => field.handleChange(event.target.value)}
    />
  )
}

function BioInput({ field }: InputProps) {
  return (
    <textarea
      aria-label="Bio"
      value={field.value}
      onChange={(event) => field.handleChange(event.target.value)}
    />
  )
}

function Summary({ field }: { field: ReadonlyFormField<string> }) {
  return <output aria-label={field.name}>{field.value}</output>
}

const { fieldComponent } = getFormHookHelpers()
const register = fieldComponent.create
const Name = register({ component: NameInput, replaceProperty: 'field' })
const Bio = register({ component: BioInput, replaceProperty: 'field' })
const { useAppForm } = createFormHook({
  fieldComponents: {
    Summary: register({ component: Summary, replaceProperty: 'field' }),
  },
})

export function SiblingForms() {
  const profile = useAppForm({
    defaultValues: { name: '' },
    fieldComponents: { Input: Name },
  })
  const about = useAppForm({
    defaultValues: { bio: 'Writer' },
    fieldComponents: { Input: Bio },
  })

  return (
    <>
      <profile.Field name="name">
        {(field) => (
          <>
            <field.Input />
            <field.Summary />
          </>
        )}
      </profile.Field>
      <about.Field name="bio">
        {(field) => (
          <>
            <field.Input />
            <field.Summary />
          </>
        )}
      </about.Field>
    </>
  )
}
