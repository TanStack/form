import { LitElement, html } from 'lit'
import { expectTypeOf, test } from 'vitest'
import { TanStackFormController, formOptions } from '../../../src/index.js'
import type {
  LitForm,
  LitFormField,
  ValidationIssue,
} from '../../../src/index.js'

const sharedOptions = formOptions({
  defaultValues: { enabled: false },
  validators: [],
})

const errorOptions = formOptions({
  defaultValues: { enabled: false },
  validators: [
    {
      triggers: ['change'],
      run: ({ value }) => {
        expectTypeOf(value).toEqualTypeOf<{ enabled: boolean }>()
        return { message: 'Validation issue', source: 'validation' as const }
      },
    },
  ],
  onSubmit: ({ value, createValidationError }) => {
    expectTypeOf(value).toEqualTypeOf<{ enabled: boolean }>()
    return createValidationError({
      form: { message: 'Submit issue', source: 'submit' as const },
      fields: {
        enabled: { message: 'Field issue', source: 'submit-field' as const },
      },
    })
  },
})

class ChildForm extends LitElement {
  declare form: LitForm<typeof sharedOptions>
  declare field: LitFormField<boolean>
}

export class SharedOptions extends LitElement {
  form = new TanStackFormController(this, {
    ...sharedOptions,
    onSubmit: ({ createValidationError }) =>
      createValidationError({
        form: { message: 'Late submit', source: 'late' as const },
        fields: {},
      }),
  })
  withErrors = new TanStackFormController(this, errorOptions)

  render() {
    const child = new ChildForm()
    child.form = this.form
    const fieldPart = this.form.field({ name: 'enabled' }, (field) => {
      expectTypeOf(field.value).toEqualTypeOf<boolean>()
      child.field = field
      // @ts-expect-error A core form object cannot replace a controller property.
      child.form = this.form.api
      // @ts-expect-error The inferred field rejects string updates.
      field.handleChange('yes')
      return html`${field.value}`
    })
    const annotated: LitForm<typeof errorOptions> = this.withErrors
    const errors = annotated.subscribe(
      (state) => state.errors,
      (selected) => {
        expectTypeOf(selected).toEqualTypeOf<
          Array<
            | { message: string; source: 'validation' }
            | { message: string; source: 'submit' }
          >
        >()
        return html`${selected.map((issue) => issue.message)}`
      },
    )
    return html`${fieldPart}${errors}`
  }
}

test('retains reusable option values and handlers supplied when creating controllers', () => {
  expectTypeOf<SharedOptions['form']>().toExtend<
    LitForm<typeof sharedOptions>
  >()
  expectTypeOf<
    LitForm<typeof sharedOptions>['api']['state']['values']
  >().toEqualTypeOf<{ enabled: boolean }>()
  expectTypeOf<
    LitForm<typeof sharedOptions>['api']['state']['errors']
  >().toEqualTypeOf<Array<ValidationIssue>>()
  expectTypeOf<SharedOptions['form']['api']['state']['errors']>().toEqualTypeOf<
    Array<{ message: string; source: 'late' }>
  >()
  // @ts-expect-error Lit annotations accept options objects, not factories.
  type FactoryForm = LitForm<() => typeof sharedOptions>
})

test('retains shared errors and subscription selection inference', () => {
  type Issue =
    | { message: string; source: 'validation' }
    | { message: string; source: 'submit' }
  expectTypeOf<SharedOptions['withErrors']>().toExtend<
    LitForm<typeof errorOptions>
  >()
  expectTypeOf<
    LitForm<typeof errorOptions>['api']['state']['errors']
  >().toEqualTypeOf<Array<Issue>>()
})

export class UpdatedOptions extends LitElement {
  form: LitForm<typeof sharedOptions> = new TanStackFormController(
    this,
    sharedOptions,
  )

  updateHandlers() {
    this.form.update({
      ...sharedOptions,
      onSubmit: ({ value, createValidationError }) => {
        expectTypeOf(value).toEqualTypeOf<{ enabled: boolean }>()
        return createValidationError({ form: 'Sync issue', fields: {} })
      },
    })
    this.form.update({
      ...sharedOptions,
      onSubmit: async ({ value, createValidationError }) => {
        expectTypeOf(value).toEqualTypeOf<{ enabled: boolean }>()
        return createValidationError({ form: 'Async issue', fields: {} })
      },
    })
  }

  render() {
    return this.form.subscribe(
      (state) => [state.values.enabled, state.submissionAttempts],
      (selected) => {
        expectTypeOf(selected).toEqualTypeOf<readonly [boolean, number]>()
        return html`${selected[0]}`
      },
      (selected) => {
        expectTypeOf(selected).toEqualTypeOf<readonly [boolean, number]>()
        return selected[1] > 0
      },
    )
  }
}

test('allows synchronous and asynchronous submit handlers in controller updates', () => {
  expectTypeOf<UpdatedOptions['form']>().toEqualTypeOf<
    LitForm<typeof sharedOptions>
  >()
})
