import React from 'react'
import { useForm } from '../../../src'
import type { FormField, ReadonlyFormField } from '../../../src'

function Input({ field }: { field: FormField<string | null, string> }) {
  return (
    <input
      value={field.value ?? ''}
      onChange={(event) => field.handleChange(event.target.value)}
    />
  )
}

function NullableInput({ field }: { field: FormField<string | null> }) {
  return <Input field={field} />
}

function Length({ field }: { field: ReadonlyFormField<string> }) {
  return <output>{field.value.length}</output>
}

function List({ field }: { field: FormField<string | string[], string[]> }) {
  if (!Array.isArray(field.value)) return null
  return <button onClick={() => field.pushValue('new')}>Add</button>
}

function MixedInput({ field }: { field: FormField<string | string[]> }) {
  return <List field={field} />
}

export function DirectFields({
  defaultValues,
}: {
  defaultValues: {
    name: string
    nickname: string | null
    language: 'en' | 'fr'
    tags: string | string[]
  }
}) {
  const form = useForm({ defaultValues })
  return (
    <>
      <form.Field name="name">{(field) => <Input field={field} />}</form.Field>
      <form.Field name="nickname">
        {(field) => {
          // @ts-expect-error Length cannot read null
          const length = <Length field={field} />
          return <NullableInput field={field} />
        }}
      </form.Field>
      <form.Field name="language">
        {(field) => {
          // @ts-expect-error Input could write arbitrary strings
          const input = <Input field={field} />
          return <Length field={field} />
        }}
      </form.Field>
      <form.Field name="tags">
        {(field) => <MixedInput field={field} />}
      </form.Field>
    </>
  )
}
