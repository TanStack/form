import React, { useEffect, useState } from 'react'
import { useForm } from '../../../src'

export function UnmountedField() {
  const [show, setShow] = useState(true)
  const form = useForm({
    defaultValues: { nickname: '' },
  })

  useEffect(() => {
    if (show) return
    const timer = setTimeout(() => void form.handleSubmit(), 0)
    return () => clearTimeout(timer)
  }, [form, show])

  return (
    <>
      {show && (
        <form.Field
          name="nickname"
          validators={[{ triggers: [], run: () => 'Missing nickname' }]}
        >
          {() => null}
        </form.Field>
      )}
      <button onClick={() => setShow(false)}>Skip nickname</button>
      <form.Subscribe selector={(state) => state.isSubmitSuccessful}>
        {(successful) => (
          <output aria-label="Submitted">{String(successful)}</output>
        )}
      </form.Subscribe>
    </>
  )
}
