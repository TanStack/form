import React from 'react'
import { createFormHook, getFormHookHelpers } from '../../../src'
import type { ReadonlyFormField } from '../../../src'

function DifferentFields(props: {
  text: ReadonlyFormField<string>
  count: ReadonlyFormField<number>
  label: string
}) {
  return props.label
}

function SeparateFields(props: {
  field: ReadonlyFormField<string> | ReadonlyFormField<number>
}) {
  return String(props.field.value)
}

const { fieldComponent } = getFormHookHelpers()
const invalidOptions = {
  component: DifferentFields,
  replaceProperty: 'label' as const,
}
// @ts-expect-error stored options still need to select a field
fieldComponent.create(invalidOptions)

const textOptions = {
  component: DifferentFields,
  replaceProperty: 'text' as const,
}

const { useAppForm } = createFormHook({
  fieldComponents: {
    DifferentFields,
    Text: fieldComponent.create(textOptions),
    Count: fieldComponent.create({
      component: DifferentFields,
      replaceProperty: 'count',
    }),
    Separate: fieldComponent.create({
      component: SeparateFields,
      replaceProperty: 'field',
    }),
  },
})

export function FieldComponentInjection({
  defaultValues,
}: {
  defaultValues: { text: string; count: number; mixed: string | number }
}) {
  const form = useAppForm({ defaultValues })

  return (
    <>
      <form.Field name="text">
        {(text) => (
          <form.Field name="count">
            {(count) => (
              <>
                <text.Text count={count} label="Text" />
                <count.Count text={text} label="Count" />
                <count.DifferentFields text={text} count={count} label="Both" />
                <text.Separate />
                <count.Separate />
                {/* @ts-expect-error a number field cannot supply text */}
                <count.Text count={count} label="Text" />
                {/* @ts-expect-error a string field cannot supply count */}
                <text.Count text={text} label="Count" />
                {/* @ts-expect-error other field props remain required */}
                <text.Text label="Text" />
                {/* @ts-expect-error the selected field prop is removed */}
                <count.Count count={count} text={text} label="Count" />
                <count.DifferentFields
                  // @ts-expect-error plain components still check the supplied fields
                  text={count}
                  count={count}
                  label="Both"
                />
              </>
            )}
          </form.Field>
        )}
      </form.Field>
      <form.Field name="mixed">
        {(field) => {
          // @ts-expect-error neither field prop accepts the entire union
          return <field.Separate />
        }}
      </form.Field>
    </>
  )
}
