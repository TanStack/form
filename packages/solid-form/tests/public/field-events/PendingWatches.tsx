import { createSignal } from 'solid-js'
import { createForm } from '../../../src'

export function PendingWatches({
  report,
}: {
  report: (event: string) => void
}) {
  const [switched, setSwitched] = createSignal(false)
  const form = createForm(() => ({ defaultValues: { source: 0, target: '' } }))
  return (
    <>
      <form.Field
        name="source"
        listeners={[
          {
            triggers: ['change'],
            run: () => {
              setSwitched(true)
            },
          },
        ]}
      >
        {(field) => (
          <button onClick={() => field().handleChange(field().value + 1)}>
            Change source
          </button>
        )}
      </form.Field>
      <form.Field
        name="target"
        listeners={[
          {
            triggers: ['change'],
            watchFields: switched() ? [] : ['source'],
            run: switched()
              ? () => report('first listener')
              : () => report('old definition'),
          },
          {
            triggers: ['change'],
            watchFields: switched() ? ['source'] : [],
            run: () => report('second listener'),
          },
        ]}
        validators={[
          {
            triggers: ['change'],
            watchFields: switched() ? [] : ['source'],
            run: () => {
              report('first validator')
              return null
            },
          },
          {
            triggers: ['change'],
            watchFields: switched() ? ['source'] : [],
            run: () => {
              report('second validator')
              return null
            },
          },
        ]}
      >
        {() => null}
      </form.Field>
    </>
  )
}
