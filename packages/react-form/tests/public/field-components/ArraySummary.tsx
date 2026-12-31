import React, { memo } from 'react'
import { createFormHook, getFormHookHelpers } from '../../../src'
import type { ReadonlyFormField } from '../../../src'

function Summary({
  field,
  label,
}: {
  field: ReadonlyFormField<Array<string>>
  label: string
}) {
  return (
    <output aria-label={label}>
      {field.value.join(', ')} {field.meta.isBlurred ? 'blurred' : 'unblurred'}
    </output>
  )
}

const { fieldComponent } = getFormHookHelpers()
const prepare = fieldComponent.create
const { useAppForm } = createFormHook({
  fieldComponents: {
    MemoInput: prepare({ component: memo(Summary), replaceProperty: 'field' }),
    MemoPrepared: memo(
      prepare({ component: Summary, replaceProperty: 'field' }),
    ),
  },
})

export function ArraySummary({
  subscribeToMeta,
}: {
  subscribeToMeta: boolean
}) {
  const form = useAppForm({ defaultValues: { items: ['A', 'B'] } })
  return (
    <form.ArrayField name="items" subscribeToMeta={subscribeToMeta}>
      {(array) => (
        <>
          <Summary field={array} label="Callback" />
          <array.MemoInput label="Memo before" />
          <array.MemoPrepared label="Memo after" />
          <form.Field name="items[0]">
            {(item) => (
              <input
                aria-label="First item"
                value={item.value}
                onChange={(event) => item.handleChange(event.target.value)}
              />
            )}
          </form.Field>
          <button onClick={array.handleBlur}>Blur array</button>
          <button onClick={() => array.swapValues(0, 1)}>Swap</button>
          <button onClick={() => array.pushValue('C')}>Append</button>
        </>
      )}
    </form.ArrayField>
  )
}
