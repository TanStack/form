import React from 'react'
import { createFormHook } from '../../../src'
import type { DefaultOptionBehavior } from '../../../src'

export function createListenerDefaults(
  behaviour: DefaultOptionBehavior | 'bare',
  onFormEvent: (source: string) => void,
  onFieldEvent: (source: string, name: string) => void,
) {
  const { useAppForm } = createFormHook({
    fieldComponents: {},
    formComponents: {},
    defaultOptions: {
      forms: {
        listeners:
          behaviour === 'bare'
            ? [{ triggers: ['change'], run: () => onFormEvent('default') }]
            : {
                value: [
                  { triggers: ['change'], run: () => onFormEvent('default') },
                ],
                behaviour,
              },
      },
      fields: {
        listeners:
          behaviour === 'bare'
            ? [
                {
                  triggers: ['change'],
                  run: ({ fieldApi }) => onFieldEvent('default', fieldApi.name),
                },
              ]
            : {
                value: [
                  {
                    triggers: ['change'],
                    run: ({ fieldApi }) =>
                      onFieldEvent('default', fieldApi.name),
                  },
                ],
                behaviour,
              },
      },
    },
  })

  return function ListenerDefaults({
    localOption,
  }: {
    localOption: 'omitted' | 'undefined' | 'defined'
  }) {
    const form = useAppForm({
      defaultValues: { name: '', details: { relative: '', absolute: '' } },
      ...(localOption === 'omitted'
        ? {}
        : {
            listeners:
              localOption === 'undefined'
                ? undefined
                : [{ triggers: ['change'], run: () => onFormEvent('local') }],
          }),
    })

    return (
      <>
        <form.Field
          name="name"
          {...(localOption === 'omitted'
            ? {}
            : {
                listeners:
                  localOption === 'undefined'
                    ? undefined
                    : [
                        {
                          triggers: ['change'],
                          run: () => onFieldEvent('local', 'name'),
                        },
                      ],
              })}
        >
          {(field) => (
            <label>
              Name
              <input
                value={field.value}
                onChange={(event) => field.handleChange(event.target.value)}
              />
            </label>
          )}
        </form.Field>
        <form.FormGroup name="details">
          {(group) => (
            <>
              <group.Field name="relative">
                {(field) => (
                  <label>
                    Relative name
                    <input
                      value={field.value}
                      onChange={(event) =>
                        field.handleChange(event.target.value)
                      }
                    />
                  </label>
                )}
              </group.Field>
              <form.Field name="details.absolute">
                {(field) => (
                  <label>
                    Absolute name
                    <input
                      value={field.value}
                      onChange={(event) =>
                        field.handleChange(event.target.value)
                      }
                    />
                  </label>
                )}
              </form.Field>
            </>
          )}
        </form.FormGroup>
      </>
    )
  }
}
