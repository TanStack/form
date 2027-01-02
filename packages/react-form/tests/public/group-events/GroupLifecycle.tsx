import React from 'react'
import { useForm } from '../../../src'

export function GroupLifecycle({
  report,
}: {
  report: (event: string) => void
}) {
  const form = useForm({
    defaultValues: { country: 'CH', address: { city: '' } },
  })
  const [showGroup, setShowGroup] = React.useState(true)
  const [showCountry, setShowCountry] = React.useState(false)
  return (
    <>
      {showGroup && (
        <form.FormGroup
          name="address"
          validators={[
            {
              triggers: ['mount'],
              watchFields: ['country'],
              run: () => {
                report('validate')
                return undefined
              },
            },
          ]}
          listeners={[
            {
              triggers: ['mount', 'unmount', 'reset'],
              watchFields: ['country'],
              run: ({ event, fieldApi }) =>
                report(event + ' ' + (fieldApi?.name ?? 'address')),
            },
          ]}
        >
          {() => null}
        </form.FormGroup>
      )}
      {showCountry && (
        <form.Field name="country">
          {(field) => (
            <button onClick={() => field.reset()}>Reset country</button>
          )}
        </form.Field>
      )}
      <button onClick={() => setShowCountry(!showCountry)}>
        Toggle country
      </button>
      <button onClick={() => setShowGroup(false)}>Remove address</button>
    </>
  )
}
