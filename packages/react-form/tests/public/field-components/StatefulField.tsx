import React, { memo, useState } from 'react'
import { createFormHook, getFormHookHelpers } from '../../../src'
import type { ReactFormField } from '../../../src'

function Editor({
  field,
  reset,
}: {
  field: ReactFormField<string>
  reset: () => void
}) {
  const [edits, setEdits] = useState(0)
  return (
    <>
      <input
        aria-label="Editor"
        value={field.value}
        onKeyDown={(event) => {
          if (event.key === 'Escape') reset()
        }}
        onChange={(event) => {
          setEdits(edits + 1)
          field.handleChange(event.target.value)
        }}
      />
      <output aria-label="Edits">{edits}</output>
    </>
  )
}

const { fieldComponent } = getFormHookHelpers()
const { useAppForm } = createFormHook({
  fieldComponents: {
    inputs: fieldComponent.namespace({
      Editor: memo(
        fieldComponent.strict()({
          component: Editor,
          replaceProperty: 'field',
        }),
      ),
    }),
  },
})

export function StatefulField({ name }: { name: 'first' | 'last' }) {
  const form = useAppForm({ defaultValues: { first: 'Ada', last: 'Lovelace' } })
  return (
    <>
      <form.Field name={name}>
        {(field) => <field.inputs.Editor reset={() => form.reset()} />}
      </form.Field>
      <form.Subscribe selector={(state) => state.values}>
        {({ first, last }) => (
          <output aria-label="Full name">
            {first} {last}
          </output>
        )}
      </form.Subscribe>
    </>
  )
}
