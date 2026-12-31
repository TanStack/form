import { LitElement, html } from 'lit'
import { TanStackFormController, formOptions } from '../../../src/index.js'
import { defineOnce } from '../../utils.js'
import type { LitFormField, TanStackForm } from '../../../src/index.js'

const sharedOptions = formOptions({ defaultValues: { enabled: false } })

function booleanField(field: LitFormField<boolean>) {
  return html`
    <label>
      Enabled
      <input
        type="checkbox"
        .checked=${field.value}
        @change=${(event: Event) =>
          field.handleChange((event.currentTarget as HTMLInputElement).checked)}
      />
    </label>
    <output aria-label="Current enabled value">
      ${field.value ? 'Enabled' : 'Disabled'}
    </output>
  `
}

class ChildForm extends LitElement {
  static properties = { form: { attribute: false } }
  declare form: TanStackForm<typeof sharedOptions>

  render() {
    return this.form.field({ name: 'enabled' }, booleanField)
  }
}

defineOnce('lit-annotation-child', ChildForm)

export class SharedForm extends LitElement {
  form = new TanStackFormController(this, {
    ...sharedOptions,
    onSubmit: () => undefined,
  })

  render() {
    return html`<lit-annotation-child
      .form=${this.form}
    ></lit-annotation-child>`
  }
}
