import React from 'react'
import { expectTypeOf } from 'vitest'
import { useForm } from '../../../src'

export function ArrayChangeListeners() {
  const form = useForm({
    defaultValues: { guests: [{ name: '' }], guestCount: 0 },
    listeners: [
      {
        // @ts-expect-error Only field listeners support array changes.
        triggers: ['arrayChange'],
        run: () => {},
      },
    ],
  })

  return (
    <>
      <form.ArrayField
        name="guests"
        listeners={[
          {
            triggers: [
              'arrayChange',
              { trigger: 'arrayChange', when: ({ value }) => value.length > 0 },
            ],
            run: (context) => {
              expectTypeOf(context.value).toEqualTypeOf<
                Array<{ name: string }>
              >()
              if (context.event === 'arrayChange') {
                expectTypeOf(context.meta).toBeUndefined()
              }
            },
          },
        ]}
        validators={[
          {
            // @ts-expect-error Validators don't support array changes.
            triggers: ['arrayChange'],
            run: () => null,
          },
        ]}
      >
        {() => null}
      </form.ArrayField>
      <form.Field
        name="guestCount"
        listeners={[
          {
            triggers: ['arrayChange'],
            watchFields: ['guests'],
            run: ({ value, fieldApi, formApi }) => {
              expectTypeOf(value).toEqualTypeOf<number>()
              fieldApi.handleChange(formApi.getFieldValue('guests').length)
            },
          },
        ]}
      >
        {() => null}
      </form.Field>
    </>
  )
}
