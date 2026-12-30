import React from 'react'
import { createFormHook, getFormHookHelpers } from '../../../src'
import type { ReadonlyFormField } from '../../../src'
import { OptionalField } from './NestedFields'

function Range({
  start,
  end,
  label,
}: {
  start: ReadonlyFormField<string>
  end: ReadonlyFormField<string>
  label: string
}) {
  return (
    <output aria-label={label}>
      {start.value} to {end.value}
    </output>
  )
}

function Hint() {
  return <OptionalField />
}

const { fieldComponent } = getFormHookHelpers()
const { useAppForm } = createFormHook({
  fieldComponents: {
    Start: fieldComponent.create({
      component: Range,
      replaceProperty: 'start',
    }),
    End: fieldComponent.create({ component: Range, replaceProperty: 'end' }),
    Range,
    Hint,
  },
})

export function RangeForm() {
  const form = useAppForm({ defaultValues: { first: 'A', last: 'B' } })
  return (
    <form.Field name="first">
      {(first) => (
        <form.Field name="last">
          {(last) => (
            <>
              <first.Start end={last} label="Start" />
              <last.End start={first} label="End" />
              <first.Range start={last} end={first} label="Plain" />
              <first.Hint />
            </>
          )}
        </form.Field>
      )}
    </form.Field>
  )
}
