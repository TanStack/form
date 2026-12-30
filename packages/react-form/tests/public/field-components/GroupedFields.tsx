import React from 'react'
import { createFormHook, getFormHookHelpers } from '../../../src'
import type { ReadonlyFormField } from '../../../src'

function FieldName({ field }: { field: ReadonlyFormField }) {
  return <output>{field.name}</output>
}

function Replacement() {
  return <output>Replaced</output>
}

const { fieldComponent } = getFormHookHelpers()
const Name = fieldComponent.create({
  component: FieldName,
  replaceProperty: 'field',
})
const { useAppForm, defineAppFieldGroup } = createFormHook({
  fieldComponents: { shared: fieldComponent.namespace({ Name }) },
})
const contact = defineAppFieldGroup(({ strict }) => ({
  name: strict<string>(),
  phones: strict<Array<string>>(),
}))

function Contact({ fields }: { fields: typeof contact.fields }) {
  return (
    <>
      <fields.Field name="name">
        {(field) => <field.shared.Name />}
      </fields.Field>
      <fields.ArrayField name="phones">
        {(field) => <field.shared.Name />}
      </fields.ArrayField>
    </>
  )
}

const ContactFields = contact.bindComponent(Contact, 'fields')

export function GroupedFields({ show }: { show: boolean }) {
  const form = useAppForm({
    defaultValues: {
      home: { name: '', phones: [''] },
      work: { contact: '', numbers: [''] },
    },
    fieldComponents: {
      local: fieldComponent.namespace({ Name: show ? Replacement : Name }),
    },
  })

  if (!show) return null
  return (
    <>
      <form.FormGroup name="home">
        {(group) => (
          <>
            <group.Field name="name">
              {(field) => <field.local.Name />}
            </group.Field>
            <group.ArrayField name="phones">
              {(field) => <field.local.Name />}
            </group.ArrayField>
          </>
        )}
      </form.FormGroup>
      <ContactFields
        form={form}
        fields={{ name: 'work.contact', phones: 'work.numbers' }}
      />
    </>
  )
}
