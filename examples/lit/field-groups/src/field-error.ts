import { html, nothing } from 'lit'
import type { ReadonlyFormField } from '@tanstack/lit-form'

export function fieldError(field: ReadonlyFormField) {
  return html`<small
    role=${field.meta.isInvalid ? 'alert' : nothing}
    aria-live="polite"
  >
    ${field.errors.map((error) => error.message).join(', ')}
  </small>`
}
