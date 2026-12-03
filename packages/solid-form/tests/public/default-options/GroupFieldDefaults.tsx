import { createSignal } from 'solid-js'
import { createFormHook } from '../../../src'

export function createGroupFieldDefaults(onDefault: (name: string) => void) {
  const { useAppForm } = createFormHook({
    fieldComponents: {},
    formComponents: {},
    defaultOptions: {
      fields: {
        listeners: [
          {
            triggers: ['change'],
            run: ({ fieldApi }) => onDefault(fieldApi.name),
          },
        ],
      },
    },
  })

  return function GroupFieldDefaults() {
    const [fieldProps] = createSignal({ name: 'inherited' as const })
    const form = useAppForm(() => ({
      defaultValues: { guest: { inherited: '', cleared: '' } },
    }))

    return (
      <form.FormGroup name="guest">
        {(group) => (
          <>
            <group.Field {...fieldProps()}>
              {(field) => (
                <label>
                  Inherited name
                  <input
                    value={field().value}
                    onInput={(event) =>
                      field().handleChange(event.currentTarget.value)
                    }
                  />
                </label>
              )}
            </group.Field>
            <group.Field name="cleared" listeners={undefined}>
              {(field) => (
                <label>
                  Cleared name
                  <input
                    value={field().value}
                    onInput={(event) =>
                      field().handleChange(event.currentTarget.value)
                    }
                  />
                </label>
              )}
            </group.Field>
          </>
        )}
      </form.FormGroup>
    )
  }
}
