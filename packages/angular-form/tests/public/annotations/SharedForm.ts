import { ChangeDetectionStrategy, Component, input } from '@angular/core'
import { TanStackField, formOptions, injectForm } from '../../../src/index'
import type { AngularForm } from '../../../src/index'

const personFormOptions = formOptions({
  defaultValues: { firstName: '', lastName: 'Lovelace' },
})

@Component({
  selector: 'app-child-form',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TanStackField],
  template: `
    <ng-container [tanstackField]="form()" name="lastName" #field="field">
      <label [for]="field.api.name">Last name:</label>
      <input
        [id]="field.api.name"
        [value]="field.api.value"
        (input)="field.api.handleChange($any($event).target.value)"
      />
      <output aria-label="Current last name">{{ field.api.value }}</output>
    </ng-container>
  `,
})
export class ChildForm {
  form = input.required<AngularForm<typeof personFormOptions>>()
}

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ChildForm],
  template: `<app-child-form [form]="form" />`,
})
export class SharedForm {
  form = injectForm({
    ...personFormOptions,
    onSubmit: () => undefined,
  })
}
