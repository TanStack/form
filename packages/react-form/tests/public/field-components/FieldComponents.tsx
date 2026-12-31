import React from 'react'
import { createFormHook, getFormHookHelpers } from '../../../src'
import type { FormField, ReadonlyFormField } from '../../../src'

function TextInput({
  field,
  label,
}: {
  field: FormField<string>
  label: string
}) {
  return (
    <label>
      {label}
      <input
        value={field.value}
        onChange={(event) => field.handleChange(event.target.value)}
      />
    </label>
  )
}

function Summary({ source }: { source: ReadonlyFormField }) {
  return <output aria-label="Name summary">{String(source.value)}</output>
}

function Description({ label }: { label: string }) {
  return <span>{label}</span>
}

function Choices<TValue extends string>({
  field,
  options,
}: {
  field: FormField<TValue>
  options: ReadonlyArray<NoInfer<TValue>>
}) {
  return (
    <fieldset>
      <legend>Color</legend>
      {options.map((option) => (
        <label key={option}>
          {option}
          <input
            type="radio"
            name={field.name}
            value={option}
            checked={field.value === option}
            onChange={() => field.handleChange(option)}
          />
        </label>
      ))}
      <output aria-label="Selected color">{field.value}</output>
    </fieldset>
  )
}

const { fieldComponent, formHook } = getFormHookHelpers()
const { useAppForm } = createFormHook({
  fieldComponents: {
    TextInput: fieldComponent.create({
      component: TextInput,
      replaceProperty: 'field',
    }),
    Summary: fieldComponent.create({
      component: Summary,
      replaceProperty: 'source',
    }),
    Description,
    Choices,
  },
})

export function AvailableControls() {
  const form = useAppForm({
    defaultValues: { name: '' },
    fieldComponents: {
      labels: formHook.namespace({
        Short: Description,
        Long: Description,
      }),
    },
  })

  return (
    <form.Field name="name">
      {(field) => {
        const controls = []
        for (const key in field) {
          if (key === 'TextInput' || key === 'labels') controls.push(key)
        }
        return (
          <>
            <output aria-label="Controls">{controls.join(', ')}</output>
            <output aria-label="Labels">
              {Object.keys(field.labels).join(', ')}
            </output>
            {'TextInput' in field && <field.TextInput label="Name" />}
            <field.labels.Short label={field.value} />
          </>
        )
      }}
    </form.Field>
  )
}

export function FieldComponents() {
  const form = useAppForm({
    defaultValues: { name: '', color: 'red' as 'red' | 'blue' },
  })

  return (
    <>
      <form.Field name="name">
        {(field) => (
          <>
            <field.TextInput label="Name" />
            <field.Summary />
            <field.Description label="Choose a name" />
          </>
        )}
      </form.Field>
      <form.Field name="color">
        {(field) => <field.Choices field={field} options={['red', 'blue']} />}
      </form.Field>
    </>
  )
}
