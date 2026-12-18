import React from 'react'
import { formOptions, useForm } from '../../../src'
import type { ServerState } from '../../../src'

export const selectionOptions = formOptions({
  defaultValues: 'Default' as string | null,
})

export function NullableSelection({
  serverState,
}: {
  serverState?: ServerState<string | null, unknown, unknown>
}) {
  const form = useForm({ ...selectionOptions, serverState })

  return (
    <form.Subscribe selector={(state) => state.values}>
      {(values) => (
        <output>{JSON.stringify([values, form.defaultValues])}</output>
      )}
    </form.Subscribe>
  )
}
