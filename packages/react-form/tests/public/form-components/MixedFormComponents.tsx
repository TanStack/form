import React, { Suspense, lazy, memo } from 'react'
import { createFormHook, getFormHookHelpers } from '../../../src'
import type { TanStackForm } from '../../../src'

function Notice({ message }: { message: string }) {
  return <p>{message}</p>
}

function FormStatus({ form }: { form: TanStackForm }) {
  return (
    <form.Subscribe selector={(state) => state.isDirty}>
      {(isDirty) => (
        <output aria-label="Form status">
          {isDirty ? 'Edited' : 'Pristine'}
        </output>
      )}
    </form.Subscribe>
  )
}

const MemoNotice = memo(Notice)
const LazyNotice = lazy(() => Promise.resolve({ default: Notice }))
const LazyStatus = lazy(() => Promise.resolve({ default: FormStatus }))
const { formComponent, formHook } = getFormHookHelpers()
const { MemoNotice: Heading, ...notices } = formHook.namespace({
  MemoNotice,
  LazyNotice,
})
const { useAppForm } = createFormHook({
  fieldComponents: {},
  formComponents: {
    layout: formHook.namespace({
      notices: { ...notices, Heading },
      Status: formComponent.create({
        component: LazyStatus,
        replaceProperty: 'form',
      }),
    }),
  },
})

export function MixedFormComponents() {
  const form = useAppForm({ defaultValues: { name: 'Alice' } })

  return (
    <Suspense fallback={<p>Loading components</p>}>
      <form.layout.notices.Heading message="Memo component" />
      <form.layout.notices.LazyNotice message="Lazy component" />
      <form.layout.Status />
      <form.Field name="name">
        {(field) => (
          <input
            aria-label="Name"
            value={field.value}
            onChange={(event) => field.handleChange(event.target.value)}
          />
        )}
      </form.Field>
    </Suspense>
  )
}
