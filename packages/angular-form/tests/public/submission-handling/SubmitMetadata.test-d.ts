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
})

@Component({ template: '' })
export class SubmitMetadata {
  form = injectForm({
    ...options,
    onSubmit: ({ submitMeta }) => {
      expectTypeOf(submitMeta).toEqualTypeOf<Meta | undefined>()
    },
    onSubmitInvalid: ({ submitMeta }) => {
      expectTypeOf(submitMeta).toEqualTypeOf<Meta | undefined>()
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
