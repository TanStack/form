import { html } from 'lit'
import type { TanStackForm } from '@tanstack/lit-form'

export function formSubmitButton(form: TanStackForm) {
  return form.subscribe(
    (state) => [state.canSubmit, state.isSubmitting] as const,
    ([canSubmit, isSubmitting]) => html`
      <button type="submit" ?disabled=${!canSubmit || isSubmitting}>
        ${isSubmitting ? '...' : 'Submit'}
      </button>
    `,
  )
}
