import React, { useState } from 'react'
import { useForm } from '../../../src'

export function WatchUntilMount() {
  const [show, setShow] = useState(false)
  const form = useForm({ defaultValues: { name: '', nickname: '' } })

  return (
    <>
      <form.Field
        name="name"
        listeners={[
          {
            triggers: ['change'],
            watchFields: show ? [] : ['nickname'],
            run: () => undefined,
          },
        ]}
      >
        {() => null}
      </form.Field>
      <button onClick={() => setShow(true)}>Add nickname</button>
      {show && (
        <form.Field
          name="nickname"
          validators={[{ triggers: ['change'], run: () => 'Taken' }]}
        >
          {(field) => (
            <output aria-label="Nickname">
              {field.meta.errors[0]?.message}
            </output>
          )}
        </form.Field>
      )}
      <button onClick={() => form.setFieldValue('nickname', 'Sam')}>
        Fill nickname
      </button>
    </>
  )
}
