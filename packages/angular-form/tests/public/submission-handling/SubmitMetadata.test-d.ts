import { Component } from '@angular/core'
import { expectTypeOf } from 'vitest'
import { formOptions, injectForm } from '../../../src'
import type {
  AngularForm,
  ScopedErrorTypes,
  TanStackField,
  TanStackFormGroup,
} from '../../../src'

type Meta = 'save' | 'publish'
const options = formOptions({
  defaultValues: { details: { name: '' } },
  submitMeta: 'save' as Meta,
  validators: [
    {
      triggers: ['change'],
      run: (context) => {
        if (context.event === 'submit') {
          expectTypeOf(context.submitMeta).toEqualTypeOf<Meta>()
        } else {
          expectTypeOf(context.submitMeta).toBeUndefined()
        }
        return null
      },
    },
  ],
  listeners: [
    {
      triggers: ['submit', 'change'],
      run: (context) => {
        if (context.event === 'submit') {
          expectTypeOf(context.submitMeta).toEqualTypeOf<Meta>()
        } else {
          expectTypeOf(context.submitMeta).toBeUndefined()
        }
      },
    },
  ],
})

@Component({ template: '' })
export class SubmitMetadata {
  form = injectForm({
    ...options,
    onSubmit: ({ submitMeta }) => {
      expectTypeOf(submitMeta).toEqualTypeOf<Meta>()
    },
    onSubmitInvalid: ({ submitMeta }) => {
      expectTypeOf(submitMeta).toEqualTypeOf<Meta>()
    },
  })

  check() {
    const form: AngularForm<typeof options> = this.form
    expectTypeOf(form.handleSubmit)
      .parameter(0)
      .toEqualTypeOf<Meta | undefined>()
    // @ts-expect-error Submit calls cannot widen the metadata type.
    form.handleSubmit('delete')
  }
}

type Group = TanStackFormGroup<
  { details: { name: string } },
  'details',
  { name: string },
  [],
  ScopedErrorTypes<never, never>,
  void,
  Meta
>
expectTypeOf<Group['api']['form']['handleSubmit']>()
  .parameter(0)
  .toEqualTypeOf<Meta | undefined>()
expectTypeOf<Group['api']['handleSubmit']>()
  .parameter(0)
  .toEqualTypeOf<Meta | undefined>()
type Field = TanStackField<SubmitMetadata['form'], 'details.name', string, []>
expectTypeOf<Field['api']['form']['handleSubmit']>()
  .parameter(0)
  .toEqualTypeOf<Meta | undefined>()
type GroupField = TanStackField<Group['api'], 'name', string, []>
expectTypeOf<GroupField['api']['form']['handleSubmit']>()
  .parameter(0)
  .toEqualTypeOf<Meta | undefined>()
