import { For } from 'solid-js'
import type { SolidFormField } from '@tanstack/solid-form'

export function FieldError(props: { field: SolidFormField }) {
  return (
    <small
      role={props.field().meta.isInvalid ? 'alert' : undefined}
      aria-live="polite"
    >
      <For each={props.field().errors}>
        {(error, index) => (
          <>
            {index() > 0 ? '\n' : ''}
            {error.message}
          </>
        )}
      </For>
    </small>
  )
}
