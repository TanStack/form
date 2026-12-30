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

const { useAppForm } = createFormHook({
  fieldComponents: {
    ...components,
    Summary: create({ component: Summary, replaceProperty: 'field' }),
    Unrestricted: create({ component: Unrestricted, replaceProperty: 'field' }),
    Profile: create({ component: Profile, replaceProperty: 'field' }),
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
          return <field.Profile />
        }}
      </form.Field>
      <form.Field name="nickname">
        {(field) => {
          expectTypeOf<MatchingKeys<typeof field>>().toEqualTypeOf<
            'NullableText' | 'WriteText'
          >()
          return <field.NullableText />
        }}
      </form.Field>
      <form.Field name="language">
        {(field) => {
          expectTypeOf<MatchingKeys<typeof field>>().toEqualTypeOf<'Length'>()
          return <field.Length />
        }}
      </form.Field>
      <form.Field name="nullableLanguage">
        {(field) => {
          expectTypeOf<MatchingKeys<typeof field>>().toBeNever()
          return <field.Summary />
        }}
      </form.Field>
      <form.Field name="optional">
        {(field) => {
          expectTypeOf<
            MatchingKeys<typeof field>
          >().toEqualTypeOf<'WriteText'>()
          return <field.WriteText />
        }}
      </form.Field>
      <form.Field name="unknown">
        {(field) => {
          expectTypeOf<
            MatchingKeys<typeof field>
          >().toEqualTypeOf<'WriteText'>()
          expectTypeOf(field.Plain).toEqualTypeOf<typeof Text>()
          return <field.Unrestricted />
        }}
      </form.Field>
      <form.Field name="unchecked">
        {(field) => {
          expectTypeOf<MatchingKeys<typeof field>>().toEqualTypeOf<
            keyof typeof components
          >()
          return <field.Text />
        }}
      </form.Field>
    </>
  )
}

export function OtherOwner({
  defaultValues,
}: {
  defaultValues: { unchecked: any }
}) {
  const form = useAppForm({ defaultValues })
  return (
    <form.Field name="unchecked">
      {(field) => {
        // @ts-expect-error even an unchecked value requires the correct form owner
        void field.Profile
        return <field.Text />
      }}
    </form.Field>
  )
}
