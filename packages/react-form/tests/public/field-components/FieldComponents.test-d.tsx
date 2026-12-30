import React from 'react'
import { expectTypeOf } from 'vitest'
import { createFormHook, getFormHookHelpers } from '../../../src'
import type { FormField, ReadonlyFormField } from '../../../src'

function Summary<TValue = string>(props: {
  source: ReadonlyFormField<TValue>
  onValue: (value: NoInfer<TValue>) => void
}) {
  return String(props.source.value)
}

function Choices<TValue extends string>(props: {
  field: FormField<TValue>
  options: ReadonlyArray<NoInfer<TValue>>
  onSelect: (value: NoInfer<TValue>) => void
}) {
  return props.options.map((value) => (
    <button
      key={value}
      onClick={() => {
        props.field.handleChange(value)
        props.onSelect(value)
      }}
    >
      {value}
    </button>
  ))
}

const { fieldComponent } = getFormHookHelpers()
const PreparedSummary = fieldComponent.create({
  component: Summary,
  replaceProperty: 'source',
})
const { useAppForm } = createFormHook({
  fieldComponents: { Choices, Summary },
})

export function FieldComponentTypes({
  defaultValues,
}: {
  defaultValues: { color: 'red' | 'blue'; count: number; unknown: unknown }
}) {
  const form = useAppForm({ defaultValues })

  return (
    <>
      <form.Field name="color">
        {(field) => (
          <>
            <Choices
              field={field}
              options={['blue']}
              onSelect={(value) => {
                expectTypeOf(value).toEqualTypeOf<'red' | 'blue'>()
              }}
            />
            <field.Choices
              field={field}
              options={['red']}
              onSelect={(value) => {
                expectTypeOf(value).toEqualTypeOf<'red' | 'blue'>()
              }}
            />
            <field.Choices
              field={field}
              // @ts-expect-error options cannot widen the field value
              options={['green']}
              onSelect={() => {}}
            />
            {/* @ts-expect-error plain registration keeps the required field prop */}
            <field.Choices options={[]} onSelect={() => {}} />
          </>
        )}
      </form.Field>
      <form.Field name="count">
        {(field) => (
          <>
            <PreparedSummary
              source={field}
              onValue={(value) => {
                expectTypeOf(value).toEqualTypeOf<number>()
              }}
            />
            <field.Summary
              source={field}
              onValue={(value) => {
                expectTypeOf(value).toEqualTypeOf<number>()
              }}
            />
            {/* @ts-expect-error the caller must supply a string field */}
            <field.Choices field={field} options={[]} onSelect={() => {}} />
          </>
        )}
      </form.Field>
      <form.Field name="unknown">
        {(field) => (
          <PreparedSummary
            source={field}
            onValue={(value) => {
              expectTypeOf(value).toEqualTypeOf<unknown>()
            }}
          />
        )}
      </form.Field>
    </>
  )
}
