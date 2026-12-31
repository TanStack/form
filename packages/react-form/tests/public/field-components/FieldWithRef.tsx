import React, { forwardRef, useRef } from 'react'
import { createFormHook } from '../../../src'

const Input = forwardRef<HTMLInputElement>(function Input(_, ref) {
  return <input aria-label="Name" ref={ref} />
})

const { useAppForm } = createFormHook({ fieldComponents: { Input } })

export function FieldWithRef() {
  const form = useAppForm({ defaultValues: { name: '' } })
  const input = useRef<HTMLInputElement>(null)

  return (
    <>
      <form.Field name="name">
        {(field) => <field.Input ref={input} />}
      </form.Field>
      <button onClick={() => input.current?.focus()}>Focus name</button>
    </>
  )
}
