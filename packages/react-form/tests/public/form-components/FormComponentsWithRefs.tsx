import React, { forwardRef, useRef } from 'react'
import { createFormHook, getFormHookHelpers } from '../../../src'
import type { TanStackForm } from '../../../src'

const Input = forwardRef<
  HTMLInputElement,
  { owner: TanStackForm; label: string }
>(function Input({ owner, label }, ref) {
  return <input aria-label={label} form={owner.formId} ref={ref} />
})

const Prepared = getFormHookHelpers().formComponent.create({
  component: Input,
  replaceProperty: 'owner',
})
const { useAppForm } = createFormHook({ formComponents: { Input, Prepared } })

export function FormComponentsWithRefs() {
  const form = useAppForm({ defaultValues: {} })
  const direct = useRef<HTMLInputElement>(null)
  const bound = useRef<HTMLInputElement>(null)
  const ordinary = useRef<HTMLInputElement>(null)

  return (
    <>
      <Prepared owner={form} label="Direct" ref={direct} />
      <form.Prepared label="Bound" ref={bound} />
      <form.Input owner={form} label="Ordinary" ref={ordinary} />
      <button onClick={() => direct.current?.focus()}>Focus Direct</button>
      <button onClick={() => bound.current?.focus()}>Focus Bound</button>
      <button onClick={() => ordinary.current?.focus()}>Focus Ordinary</button>
    </>
  )
}
