import React from 'react'
import { expectTypeOf } from 'vitest'
import { createFormHook, getFormHookHelpers } from '../../../src'
import type { FormField, ReadonlyFormField } from '../../../src'

const { fieldComponent } = getFormHookHelpers()

function Length({ field }: { field: ReadonlyFormField<string> }) {
  return field.value.length
}

function Text({ field }: { field: FormField<string> }) {
  return field.value
}

function NullableText({ field }: { field: FormField<string | null, string> }) {
  return field.value
}

function WriteText({ field }: { field: FormField<unknown, string> }) {
  return <button onClick={() => field.handleChange('')}>Clear</button>
}

const { create } = fieldComponent
const components = {
  Length: create({ component: Length, replaceProperty: 'field' }),
  Text: create({ component: Text, replaceProperty: 'field' }),
  NullableText: create({ component: NullableText, replaceProperty: 'field' }),
  WriteText: create({ component: WriteText, replaceProperty: 'field' }),
}

type MatchingKeys<Field> = Extract<keyof Field, keyof typeof components>

function Summary({ field }: { field: ReadonlyFormField }) {
  return String(field.value)
}

function Unrestricted({ field }: { field: FormField<unknown> }) {
  return <button onClick={() => field.handleChange(null)}>Clear</button>
}

function Profile({
  field,
}: {
  field: FormField<any> & {
    readonly form: { state: { values: { name: string } } }
  }
}) {
  return field.form.state.values.name
}

// @ts-expect-error A field component cannot require a specific form owner.
create({ component: Profile, replaceProperty: 'field' })

function NamedField({
  field,
}: {
  field: ReadonlyFormField<string> & { name: 'name' }
}) {
  return field.value
}

// @ts-expect-error A reader cannot require a particular field name.
create({ component: NamedField, replaceProperty: 'field' })

const { useAppForm } = createFormHook({
  fieldComponents: {
    ...components,
    Summary: create({ component: Summary, replaceProperty: 'field' }),
    Unrestricted: create({ component: Unrestricted, replaceProperty: 'field' }),
    Plain: Text,
  },
})

type Language = 'en' | 'fr'

export function FieldComponentInference({
  defaultValues,
}: {
  defaultValues: {
    name: string
    nickname: string | null
    language: Language
    nullableLanguage: Language | null
    optional: string | undefined
    unknown: unknown
    unchecked: any
  }
}) {
  const form = useAppForm({ defaultValues })
  return (
    <>
      <form.Field name="name">
        {(field) => {
          expectTypeOf<MatchingKeys<typeof field>>().toEqualTypeOf<
            keyof typeof components
          >()
          // @ts-expect-error the component can write anything
          void field.Unrestricted
          return (
            <>
              <NullableText field={field} />
              <components.NullableText field={field} />
            </>
          )
        }}
      </form.Field>
      <form.Field name="nickname">
        {(field) => {
          expectTypeOf<MatchingKeys<typeof field>>().toEqualTypeOf<
            'NullableText' | 'WriteText'
          >()
          return (
            <>
              {/* @ts-expect-error Length cannot read null */}
              <Length field={field} />
              {/* @ts-expect-error Length cannot read null */}
              <components.Length field={field} />
              <NullableText field={field} />
              <components.NullableText field={field} />
              <field.NullableText />
            </>
          )
        }}
      </form.Field>
      <form.Field name="language">
        {(field) => {
          expectTypeOf<MatchingKeys<typeof field>>().toEqualTypeOf<'Length'>()
          return (
            <>
              {/* @ts-expect-error the editor can write any string */}
              <Text field={field} />
              {/* @ts-expect-error the editor can write any string */}
              <components.Text field={field} />
              <Length field={field} />
              <components.Length field={field} />
              <field.Length />
            </>
          )
        }}
      </form.Field>
      <form.Field name="nullableLanguage">
        {(field) => {
          expectTypeOf<MatchingKeys<typeof field>>().toBeNever()
          return (
            <>
              {/* @ts-expect-error the editor can write any string */}
              <NullableText field={field} />
              {/* @ts-expect-error the editor can write any string */}
              <components.NullableText field={field} />
              <field.Summary />
            </>
          )
        }}
      </form.Field>
      <form.Field name="optional">
        {(field) => {
          expectTypeOf<
            MatchingKeys<typeof field>
          >().toEqualTypeOf<'WriteText'>()
          return (
            <>
              {/* @ts-expect-error the editor cannot read undefined */}
              <NullableText field={field} />
              {/* @ts-expect-error the editor cannot read undefined */}
              <components.NullableText field={field} />
              <WriteText field={field} />
              <components.WriteText field={field} />
              <field.WriteText />
            </>
          )
        }}
      </form.Field>
      <form.Field name="unknown">
        {(field) => {
          expectTypeOf<
            MatchingKeys<typeof field>
          >().toEqualTypeOf<'WriteText'>()
          expectTypeOf(field.Plain).toEqualTypeOf<typeof Text>()
          return (
            <>
              {/* @ts-expect-error Length cannot read an unknown value */}
              <Length field={field} />
              {/* @ts-expect-error Length cannot read an unknown value */}
              <components.Length field={field} />
              <WriteText field={field} />
              <components.WriteText field={field} />
              <field.Unrestricted />
            </>
          )
        }}
      </form.Field>
      <form.Field name="unchecked">
        {(field) => {
          expectTypeOf<MatchingKeys<typeof field>>().toEqualTypeOf<
            keyof typeof components
          >()
          return (
            <>
              <Text field={field} />
              <components.Text field={field} />
              <field.Text />
            </>
          )
        }}
      </form.Field>
    </>
  )
}

function AddTag({ field }: { field: FormField<string | string[], string[]> }) {
  if (!Array.isArray(field.value)) return null
  return <button onClick={() => field.pushValue('new')}>Add tag</button>
}

export function ArrayWriter({
  defaultValues,
}: {
  defaultValues: {
    tags: string[]
    mixed: string | string[]
    fixed: 'new'[]
    name: string
  }
}) {
  const form = useAppForm({
    defaultValues,
    fieldComponents: {
      AddTag: create({ component: AddTag, replaceProperty: 'field' }),
    },
  })
  return (
    <>
      <form.Field name="tags">{(field) => <field.AddTag />}</form.Field>
      <form.Field name="mixed">{(field) => <field.AddTag />}</form.Field>
      <form.Field name="fixed">
        {(field) => {
          // @ts-expect-error The editor can write arbitrary strings.
          return <field.AddTag />
        }}
      </form.Field>
      <form.Field name="name">
        {(field) => {
          // @ts-expect-error A scalar field cannot accept an array.
          return <field.AddTag />
        }}
      </form.Field>
    </>
  )
}
