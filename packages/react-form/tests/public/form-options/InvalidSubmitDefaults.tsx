import React, { useState } from 'react'
import { createFormHook } from '../../../src'
import type { DefaultOptionBehavior } from '../../../src'

export function createInvalidSubmitDefaults(
  behaviour: DefaultOptionBehavior | 'bare',
  onFormInvalid: (source: string) => void,
  onGroupInvalid: (source: string) => void,
) {
  const { useAppForm } = createFormHook({
    fieldComponents: {},
    formComponents: {},
    defaultOptions: {
      forms: {
        onSubmitInvalid:
          behaviour === 'bare'
            ? () => onFormInvalid('default')
            : { value: () => onFormInvalid('default'), behaviour },
      },
      formGroups: {
        onSubmitInvalid:
          behaviour === 'bare'
            ? () => onGroupInvalid('default')
            : { value: () => onGroupInvalid('default'), behaviour },
      },
    },
  })

  return function InvalidSubmitDefaults({
    localOption,
  }: {
    localOption: 'omitted' | 'undefined' | 'defined'
  }) {
    const [local, setLocal] = useState(localOption)
    const [formSubmissions, setFormSubmissions] = useState(0)
    const [groupSubmissions, setGroupSubmissions] = useState(0)
    const form = useAppForm({
      defaultValues: { details: { name: '' } },
      validators: [{ triggers: [], run: () => 'Invalid form' }],
      ...(local === 'omitted'
        ? {}
        : {
            onSubmitInvalid:
              local === 'undefined' ? undefined : () => onFormInvalid('local'),
          }),
    })

    return (
      <>
        <form.FormGroup
          name="details"
          validators={[{ triggers: [], run: () => 'Invalid group' }]}
          {...(local === 'omitted'
            ? {}
            : {
                onSubmitInvalid:
                  local === 'undefined'
                    ? undefined
                    : () => onGroupInvalid('local'),
              })}
        >
          {(group) => (
            <button
              onClick={async () => {
                await group.handleSubmit()
                setGroupSubmissions((count) => count + 1)
              }}
            >
              Submit invalid group
            </button>
          )}
        </form.FormGroup>
        <button
          onClick={async () => {
            await form.handleSubmit()
            setFormSubmissions((count) => count + 1)
          }}
        >
          Submit invalid form
        </button>
        <button onClick={() => setLocal('undefined')}>
          Clear local callback
        </button>
        <button onClick={() => setLocal('omitted')}>Inherit callback</button>
        <output aria-label="Completed form submissions">
          {formSubmissions}
        </output>
        <output aria-label="Completed group submissions">
          {groupSubmissions}
        </output>
      </>
    )
  }
}
