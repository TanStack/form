import { Component, input } from '@angular/core'
import { expectTypeOf, test } from 'vitest'
import {
  TanStackField,
  TanStackFormGroup,
  injectForm,
} from '../../../src/index'
import type {
  AnyFieldApi,
  AnyFormApi,
  FieldValidators,
  FormField,
  FormGroupValidators,
  TanStackForm,
} from '../../../src/index'

const sectionValues = {
  relativeValidated: false,
  relativePlain: false,
  fullValidated: false,
  fullPlain: false,
}

@Component({ selector: 'app-field-annotations', template: '' })
export class FieldAnnotations {
  field = input.required<FormField<boolean>>()
  anyField = input.required<AnyFieldApi>()
  form = input.required<TanStackForm>()
  anyForm = input.required<AnyFormApi>()
}

@Component({
  imports: [TanStackField, TanStackFormGroup, FieldAnnotations],
  template: `
    <!-- Form and group errors, with and without field errors. -->
    <ng-container
      [tanstackFormGroup]="withErrors"
      name="withGroup"
      [validators]="groupValidators"
      #all="formGroup"
    >
      <ng-container
        [tanstackField]="all.api"
        name="relativeValidated"
        [validators]="fieldValidators"
        #allRelativeValidated="field"
      >
        <app-field-annotations
          [form]="withErrors"
          [anyForm]="withErrors"
          [field]="allRelativeValidated.api"
          [anyField]="allRelativeValidated.api"
        />
      </ng-container>
      <ng-container
        [tanstackField]="all.api"
        name="relativePlain"
        #allRelativePlain="field"
      >
        <app-field-annotations
          [form]="withErrors"
          [anyForm]="withErrors"
          [field]="allRelativePlain.api"
          [anyField]="allRelativePlain.api"
        />
      </ng-container>
      <ng-container
        [tanstackField]="withErrors"
        name="withGroup.fullValidated"
        [validators]="fieldValidators"
        #allFullValidated="field"
      >
        <app-field-annotations
          [form]="withErrors"
          [anyForm]="withErrors"
          [field]="allFullValidated.api"
          [anyField]="allFullValidated.api"
        />
      </ng-container>
      <ng-container
        [tanstackField]="withErrors"
        name="withGroup.fullPlain"
        #allFullPlain="field"
      >
        <app-field-annotations
          [form]="withErrors"
          [anyForm]="withErrors"
          [field]="allFullPlain.api"
          [anyField]="allFullPlain.api"
        />
      </ng-container>
    </ng-container>

    <!-- Form errors without group errors, with and without field errors. -->
    <ng-container
      [tanstackFormGroup]="withErrors"
      name="withoutGroup"
      #formOnly="formGroup"
    >
      <ng-container
        [tanstackField]="formOnly.api"
        name="relativeValidated"
        [validators]="fieldValidators"
        #formRelativeValidated="field"
      >
        <app-field-annotations
          [form]="withErrors"
          [anyForm]="withErrors"
          [field]="formRelativeValidated.api"
          [anyField]="formRelativeValidated.api"
        />
      </ng-container>
      <ng-container
        [tanstackField]="formOnly.api"
        name="relativePlain"
        #formRelativePlain="field"
      >
        <app-field-annotations
          [form]="withErrors"
          [anyForm]="withErrors"
          [field]="formRelativePlain.api"
          [anyField]="formRelativePlain.api"
        />
      </ng-container>
      <ng-container
        [tanstackField]="withErrors"
        name="withoutGroup.fullValidated"
        [validators]="fieldValidators"
        #formFullValidated="field"
      >
        <app-field-annotations
          [form]="withErrors"
          [anyForm]="withErrors"
          [field]="formFullValidated.api"
          [anyField]="formFullValidated.api"
        />
      </ng-container>
      <ng-container
        [tanstackField]="withErrors"
        name="withoutGroup.fullPlain"
        #formFullPlain="field"
      >
        <app-field-annotations
          [form]="withErrors"
          [anyForm]="withErrors"
          [field]="formFullPlain.api"
          [anyField]="formFullPlain.api"
        />
      </ng-container>
    </ng-container>

    <!-- Group errors without form errors, with and without field errors. -->
    <ng-container
      [tanstackFormGroup]="withoutErrors"
      name="withGroup"
      [validators]="groupValidators"
      #groupOnly="formGroup"
    >
      <ng-container
        [tanstackField]="groupOnly.api"
        name="relativeValidated"
        [validators]="fieldValidators"
        #groupRelativeValidated="field"
      >
        <app-field-annotations
          [form]="withoutErrors"
          [anyForm]="withoutErrors"
          [field]="groupRelativeValidated.api"
          [anyField]="groupRelativeValidated.api"
        />
      </ng-container>
      <ng-container
        [tanstackField]="groupOnly.api"
        name="relativePlain"
        #groupRelativePlain="field"
      >
        <app-field-annotations
          [form]="withoutErrors"
          [anyForm]="withoutErrors"
          [field]="groupRelativePlain.api"
          [anyField]="groupRelativePlain.api"
        />
      </ng-container>
      <ng-container
        [tanstackField]="withoutErrors"
        name="withGroup.fullValidated"
        [validators]="fieldValidators"
        #groupFullValidated="field"
      >
        <app-field-annotations
          [form]="withoutErrors"
          [anyForm]="withoutErrors"
          [field]="groupFullValidated.api"
          [anyField]="groupFullValidated.api"
        />
      </ng-container>
      <ng-container
        [tanstackField]="withoutErrors"
        name="withGroup.fullPlain"
        #groupFullPlain="field"
      >
        <app-field-annotations
          [form]="withoutErrors"
          [anyForm]="withoutErrors"
          [field]="groupFullPlain.api"
          [anyField]="groupFullPlain.api"
        />
      </ng-container>
    </ng-container>

    <!-- No form or group errors, with and without field errors. -->
    <ng-container
      [tanstackFormGroup]="withoutErrors"
      name="withoutGroup"
      #none="formGroup"
    >
      <ng-container
        [tanstackField]="none.api"
        name="relativeValidated"
        [validators]="fieldValidators"
        #noneRelativeValidated="field"
      >
        <app-field-annotations
          [form]="withoutErrors"
          [anyForm]="withoutErrors"
          [field]="noneRelativeValidated.api"
          [anyField]="noneRelativeValidated.api"
        />
      </ng-container>
      <ng-container
        [tanstackField]="none.api"
        name="relativePlain"
        #noneRelativePlain="field"
      >
        <app-field-annotations
          [form]="withoutErrors"
          [anyForm]="withoutErrors"
          [field]="noneRelativePlain.api"
          [anyField]="noneRelativePlain.api"
        />
      </ng-container>
      <ng-container
        [tanstackField]="withoutErrors"
        name="withoutGroup.fullValidated"
        [validators]="fieldValidators"
        #noneFullValidated="field"
      >
        <app-field-annotations
          [form]="withoutErrors"
          [anyForm]="withoutErrors"
          [field]="noneFullValidated.api"
          [anyField]="noneFullValidated.api"
        />
      </ng-container>
      <ng-container
        [tanstackField]="withoutErrors"
        name="withoutGroup.fullPlain"
        #noneFullPlain="field"
      >
        <app-field-annotations
          [form]="withoutErrors"
          [anyForm]="withoutErrors"
          [field]="noneFullPlain.api"
          [anyField]="noneFullPlain.api"
        />
      </ng-container>
    </ng-container>
  `,
})
export class AssignabilityMatrix {
  withErrors = injectForm({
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
    onSubmit: () => undefined,
  })
  withoutErrors = injectForm({
    defaultValues: { withGroup: sectionValues, withoutGroup: sectionValues },
    validators: [],
    onSubmit: () => undefined,
  })
  groupValidators = [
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
  ] satisfies FormGroupValidators<
    { withGroup: typeof sectionValues; withoutGroup: typeof sectionValues },
    typeof sectionValues,
    undefined
  >
  fieldValidators = [
    {
      triggers: [],
      run: () => ({ message: 'Field issue', source: 'field' as const }),
    },
  ] satisfies FieldValidators<
    typeof sectionValues,
    boolean,
    typeof sectionValues,
    undefined
  >
}

test('accepts inferred forms with and without validation errors', () => {
  expectTypeOf<AssignabilityMatrix['withErrors']>().toExtend<TanStackForm>()
  expectTypeOf<AssignabilityMatrix['withErrors']>().toExtend<AnyFormApi>()
  expectTypeOf<AssignabilityMatrix['withoutErrors']>().toExtend<TanStackForm>()
  expectTypeOf<AssignabilityMatrix['withoutErrors']>().toExtend<AnyFormApi>()
})
