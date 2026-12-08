import { html } from 'lit'
import { textField } from './text-field'
import type { PeopleForm } from './shared-form'

export function emergencyContactFields(form: PeopleForm) {
  return html`
    <section>
      <h2>Emergency Contact</h2>
      ${form.field({ name: 'emergencyContact.fullName' }, (field) =>
        textField(field, 'Full Name'),
      )}
      ${form.field({ name: 'emergencyContact.phone' }, (field) =>
        textField(field, 'Phone'),
      )}
    </section>
  `
}
