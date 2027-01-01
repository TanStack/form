import { Component, input } from '@angular/core'
import { expectTypeOf, test } from 'vitest'
import {
  TanStackField,
  formOptions,
  injectForm,
  injectSelector,
} from '../../../src/index'
import type {
  FormField,
  ReadonlyFormField,
  TanStackForm,
  ValidationIssue,
} from '../../../src/index'

const sharedOptions = formOptions({
  defaultValues: { enabled: false, status: 'draft' as const },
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

@Component({
  selector: 'app-shared-annotations',
  template: `<span>{{ status().value.toUpperCase() }}</span>
    <button (click)="field().handleChange(true)">Enable</button>`,
})
export class SharedAnnotations {
  form = input.required<TanStackForm<typeof sharedOptions>>()
  status = input.required<ReadonlyFormField<string>>()
  field = input.required<FormField<boolean>>()
}

@Component({
  imports: [TanStackField, SharedAnnotations],
  template: `
    <ng-container [tanstackField]="form" name="enabled" #field="field">
      <ng-container [tanstackField]="form" name="status" #status="field">
        <app-shared-annotations
          [form]="form"
          [field]="field.api"
          [status]="status.api"
        />
      </ng-container>
      <button (click)="field.api.handleChange(true)">Enable</button>
    </ng-container>
  `,
})
export class SharedOptions {
  form = injectForm({
    ...sharedOptions,
    onSubmit: ({ createValidationError }) =>
      createValidationError({
        form: { message: 'Late submit', source: 'late' as const },
        fields: {},
      }),
  })
  withErrors = injectForm(errorOptions)
  enabled = injectSelector(this.form, (state) => state.values.enabled)
  errors = injectSelector(this.withErrors, (state) => state.errors)
}

test('retains reusable option values and accepts submission handlers supplied later', () => {
  expectTypeOf<SharedOptions['form']>().toExtend<
    TanStackForm<typeof sharedOptions>
  >()
  expectTypeOf<
    TanStackForm<typeof sharedOptions>['state']['values']
  >().toEqualTypeOf<{ enabled: boolean; status: 'draft' }>()
  expectTypeOf<
    TanStackForm<typeof sharedOptions>['state']['errors']
  >().toEqualTypeOf<Array<ValidationIssue>>()
  expectTypeOf<ReturnType<SharedOptions['enabled']>>().toEqualTypeOf<boolean>()
  expectTypeOf<SharedOptions['form']['state']['errors']>().toEqualTypeOf<
    Array<{ message: string; source: 'late' }>
  >()
})

test('retains shared validation and submit errors and selected signal values', () => {
  type Issue =
    | { message: string; source: 'validation' }
    | { message: string; source: 'submit' }
  expectTypeOf<SharedOptions['withErrors']>().toEqualTypeOf<
    TanStackForm<typeof errorOptions>
  >()
  expectTypeOf<
    TanStackForm<typeof errorOptions>['state']['errors']
  >().toEqualTypeOf<Array<Issue>>()
  expectTypeOf<ReturnType<SharedOptions['errors']>>().toEqualTypeOf<
    Array<Issue>
  >()
  // @ts-expect-error Angular annotations accept options objects, not factories.
  type FactoryForm = TanStackForm<() => typeof sharedOptions>
})
