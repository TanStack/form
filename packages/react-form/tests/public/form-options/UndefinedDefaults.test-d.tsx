import React from 'react'
import { expectTypeOf } from 'vitest'
import { createFormHook } from '../../../src'

const { useAppForm } = createFormHook({
  fieldComponents: {},
  formComponents: {},
  defaultOptions: {
    forms: {
      listeners: [{ triggers: ['change'], run: () => {} }],
      onSubmitInvalid: () => {},
    },
    fields: { listeners: [{ triggers: ['change'], run: () => {} }] },
    formGroups: { onSubmitInvalid: () => {} },
  },
})

export function UndefinedDefaults() {
  const form = useAppForm({
    defaultValues: { name: '', details: { age: 0 } },
    listeners: undefined,
    onSubmitInvalid: undefined,
  })
  expectTypeOf(form.state.values).toEqualTypeOf<{
    name: string
    details: { age: number }
  }>()

  return (
    <>
      <form.Field name="name" listeners={undefined}>
        {(field) => {
          expectTypeOf(field.value).toEqualTypeOf<string>()
          return null
        }}
      </form.Field>
      <form.FormGroup name="details" onSubmitInvalid={undefined}>
        {(group) => (
          <group.Field name="age" listeners={undefined}>
            {(field) => {
              expectTypeOf(field.value).toEqualTypeOf<number>()
              return null
            }}
          </group.Field>
        )}
      </form.FormGroup>
    </>
  )
}
