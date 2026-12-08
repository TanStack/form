import { html } from 'lit'
import type { LitForm } from '@tanstack/lit-form'

export function formSubmitButton(form: LitForm) {
  return form.subscribe(
    (state) => [state.canSubmit, state.isSubmitting] as const,
    ([canSubmit, isSubmitting]) => html`
      <button type="submit" ?disabled=${!canSubmit || isSubmitting}>
        ${isSubmitting ? '...' : 'Submit'}
      </button>
    `,
  )
}
