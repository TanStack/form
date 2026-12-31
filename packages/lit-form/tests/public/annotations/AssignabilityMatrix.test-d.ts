import { LitElement, html } from 'lit'
import { expectTypeOf, test } from 'vitest'
import { TanStackFormController } from '../../../src/index.js'
import type {
  AnyFieldApi,
  AnyFormApi,
  FormField,
  ReadonlyFormField,
  TanStackForm,
} from '../../../src/index.js'

const sectionValues = {
  relativeValidated: false,
  relativePlain: false,
  fullValidated: false,
  fullPlain: false,
}

function renderField(field: FormField<boolean>, anyField: AnyFieldApi) {
  expectTypeOf(field.value).toEqualTypeOf<boolean>()
  expectTypeOf(anyField.value).toBeAny()
  const reader: ReadonlyFormField = field
  return html`${reader.value}`
}

function acceptForm(form: TanStackForm, anyForm: AnyFormApi) {
  expectTypeOf(form.api).toEqualTypeOf<AnyFormApi>()
  expectTypeOf(anyForm.state.values).toBeAny()
}

export class AssignabilityMatrix extends LitElement {
  withErrors = new TanStackFormController(this, {
    defaultValues: { withGroup: sectionValues, withoutGroup: sectionValues },
    validators: [
      {
        triggers: [],
        run: () => ({
          form: { message: 'Form issue', source: 'form' as const },
          fields: {
            'withGroup.relativeValidated': {
              message: 'Routed issue',
              source: 'form-field' as const,
            },
          },
        }),
      },
    ],
  })
  withoutErrors = new TanStackFormController(this, {
    defaultValues: {
      withGroup: sectionValues,
      withoutGroup: sectionValues,
      status: 'draft' as const,
    },
    validators: [],
  })

  render() {
    acceptForm(this.withErrors, this.withErrors.api)
    acceptForm(this.withoutErrors, this.withoutErrors.api)

    const status = this.withoutErrors.field({ name: 'status' }, (field) => {
      expectTypeOf(field).toExtend<ReadonlyFormField<string>>()
      expectTypeOf(field).not.toExtend<FormField<string>>()
      return html`${field.value}`
    })

    return html`
      ${status}
      ${this.withErrors.formGroup(
        {
          name: 'withGroup',
          validators: [
            {
              triggers: [],
              run: () => ({
                form: { message: 'Group issue', source: 'group' as const },
                fields: {
                  relativeValidated: {
                    message: 'Routed issue',
                    source: 'group-field' as const,
                  },
                },
              }),
            },
          ],
        },
        (group) => html`
          ${group.field(
            {
              name: 'relativeValidated',
              validators: [
                {
                  triggers: [],
                  run: () => ({
                    message: 'Field issue',
                    source: 'field' as const,
                  }),
                },
              ],
            },
            (field) => renderField(field, field),
          )}
          ${group.field({ name: 'relativePlain' }, (field) => renderField(field, field))}
          ${this.withErrors.field(
            {
              name: 'withGroup.fullValidated',
              validators: [
                {
                  triggers: [],
                  run: () => ({
                    message: 'Field issue',
                    source: 'field' as const,
                  }),
                },
              ],
            },
            (field) => renderField(field, field),
          )}
          ${this.withErrors.field({ name: 'withGroup.fullPlain' }, (field) => renderField(field, field))}
        `,
      )}
      ${this.withErrors.formGroup(
        { name: 'withoutGroup' },
        (group) => html`
          ${group.field(
            {
              name: 'relativeValidated',
              validators: [
                {
                  triggers: [],
                  run: () => ({
                    message: 'Field issue',
                    source: 'field' as const,
                  }),
                },
              ],
            },
            (field) => renderField(field, field),
          )}
          ${group.field({ name: 'relativePlain' }, (field) => renderField(field, field))}
          ${this.withErrors.field(
            {
              name: 'withoutGroup.fullValidated',
              validators: [
                {
                  triggers: [],
                  run: () => ({
                    message: 'Field issue',
                    source: 'field' as const,
                  }),
                },
              ],
            },
            (field) => renderField(field, field),
          )}
          ${this.withErrors.field({ name: 'withoutGroup.fullPlain' }, (field) => renderField(field, field))}
        `,
      )}
      ${this.withoutErrors.formGroup(
        {
          name: 'withGroup',
          validators: [
            {
              triggers: [],
              run: () => ({
                form: { message: 'Group issue', source: 'group' as const },
                fields: {
                  relativeValidated: {
                    message: 'Routed issue',
                    source: 'group-field' as const,
                  },
                },
              }),
            },
          ],
        },
        (group) => html`
          ${group.field(
            {
              name: 'relativeValidated',
              validators: [
                {
                  triggers: [],
                  run: () => ({
                    message: 'Field issue',
                    source: 'field' as const,
                  }),
                },
              ],
            },
            (field) => renderField(field, field),
          )}
          ${group.field({ name: 'relativePlain' }, (field) => renderField(field, field))}
          ${this.withoutErrors.field(
            {
              name: 'withGroup.fullValidated',
              validators: [
                {
                  triggers: [],
                  run: () => ({
                    message: 'Field issue',
                    source: 'field' as const,
                  }),
                },
              ],
            },
            (field) => renderField(field, field),
          )}
          ${this.withoutErrors.field({ name: 'withGroup.fullPlain' }, (field) => renderField(field, field))}
        `,
      )}
      ${this.withoutErrors.formGroup(
        { name: 'withoutGroup' },
        (group) => html`
          ${group.field(
            {
              name: 'relativeValidated',
              validators: [
                {
                  triggers: [],
                  run: () => ({
                    message: 'Field issue',
                    source: 'field' as const,
                  }),
                },
              ],
            },
            (field) => renderField(field, field),
          )}
          ${group.field({ name: 'relativePlain' }, (field) => renderField(field, field))}
          ${this.withoutErrors.field(
            {
              name: 'withoutGroup.fullValidated',
              validators: [
                {
                  triggers: [],
                  run: () => ({
                    message: 'Field issue',
                    source: 'field' as const,
                  }),
                },
              ],
            },
            (field) => renderField(field, field),
          )}
          ${this.withoutErrors.field({ name: 'withoutGroup.fullPlain' }, (field) => renderField(field, field))}
        `,
      )}
    `
  }
}

test('accepts inferred controllers and core APIs with and without form errors', () => {
  expectTypeOf<AssignabilityMatrix['withErrors']>().toExtend<TanStackForm>()
  expectTypeOf<AssignabilityMatrix['withoutErrors']>().toExtend<TanStackForm>()
  expectTypeOf<
    AssignabilityMatrix['withErrors']['api']
  >().toExtend<AnyFormApi>()
  expectTypeOf<
    AssignabilityMatrix['withoutErrors']['api']
  >().toExtend<AnyFormApi>()
})
