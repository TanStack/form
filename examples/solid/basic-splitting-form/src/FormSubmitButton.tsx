import type { TanStackForm } from '@tanstack/solid-form'

export function FormSubmitButton(props: { form: TanStackForm }) {
  return (
    <props.form.Subscribe
      selector={(state) => [state.canSubmit, state.isSubmitting] as const}
    >
      {(state) => (
        <button type="submit" disabled={!state()[0] || state()[1]}>
          {state()[1] ? '...' : 'Submit'}
        </button>
      )}
    </props.form.Subscribe>
  )
}
