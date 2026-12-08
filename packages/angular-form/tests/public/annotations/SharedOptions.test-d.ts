import { Component, input } from '@angular/core'
import { expectTypeOf, test } from 'vitest'
import {
  TanStackField,
  formOptions,
  injectForm,
  injectSelector,
} from '../../../src/index'
import type {
  AngularForm,
  AngularFormField,
  ValidationIssue,
} from '../../../src/index'

const sharedOptions = formOptions({
  defaultValues: { enabled: false },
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
  template: `<button (click)="field().handleChange(true)">Enable</button>`,
})
export class SharedAnnotations {
  form = input.required<AngularForm<typeof sharedOptions>>()
  field = input.required<AngularFormField<boolean>>()
}

@Component({
  imports: [TanStackField, SharedAnnotations],
  template: `
    <ng-container [tanstackField]="form" name="enabled" #field="field">
      <app-shared-annotations [form]="form" [field]="field.api" />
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
    AngularForm<typeof sharedOptions>
  >()
  expectTypeOf<
    AngularForm<typeof sharedOptions>['state']['values']
  >().toEqualTypeOf<{ enabled: boolean }>()
  expectTypeOf<
    AngularForm<typeof sharedOptions>['state']['errors']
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
    AngularForm<typeof errorOptions>
  >()
  expectTypeOf<
    AngularForm<typeof errorOptions>['state']['errors']
  >().toEqualTypeOf<Array<Issue>>()
  expectTypeOf<ReturnType<SharedOptions['errors']>>().toEqualTypeOf<
    Array<Issue>
  >()
  // @ts-expect-error Angular annotations accept options objects, not factories.
  type FactoryForm = AngularForm<() => typeof sharedOptions>
})
