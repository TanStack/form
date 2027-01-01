import React, { forwardRef, useRef } from 'react'
import { createFormHook, getFormHookHelpers } from '../../../src'
import type { TanStackForm } from '../../../src'

const Input = forwardRef<HTMLInputElement, { owner: TanStackForm }>(
  function Input({ owner }, ref) {
    return <input form={owner.formId} ref={ref} />
  },
)

const Prepared = getFormHookHelpers().formComponent.create({
  component: Input,
  replaceProperty: 'owner',
})
const { useAppForm } = createFormHook({ formComponents: { Input, Prepared } })

function FormComponentsWithRefs() {
  const form = useAppForm({ defaultValues: {} })
  const input = useRef<HTMLInputElement>(null)
  const button = useRef<HTMLButtonElement>(null)

  return (
    <>
      <Prepared owner={form} ref={input} />
      <form.Prepared ref={input} />
      <form.Input owner={form} ref={input} />
      {/* @ts-expect-error the prepared component forwards an input ref */}
      <Prepared owner={form} ref={button} />
      {/* @ts-expect-error binding preserves the input ref */}
      <form.Prepared ref={button} />
      {/* @ts-expect-error ordinary registrations preserve the input ref */}
      <form.Input owner={form} ref={button} />
    </>
  )
}

void FormComponentsWithRefs
