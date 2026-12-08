import { html } from 'lit'
import { stringField } from './string-field'
import type { ProfileForm } from './shared-form'

export function formSection(form: ProfileForm) {
  return html`
    ${form.field({ name: 'address.street' }, (field) =>
      stringField(field, 'Street'),
    )}
    ${form.field({ name: 'address.country' }, (field) =>
      stringField(field, 'Country'),
    )}
  `
}
