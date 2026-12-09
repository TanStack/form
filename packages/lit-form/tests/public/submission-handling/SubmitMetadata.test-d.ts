import { LitElement } from 'lit'
import { expectTypeOf } from 'vitest'
import { TanStackFormController, formOptions } from '../../../src/index.js'
import type { LitForm } from '../../../src/index.js'

type Meta = 'save' | 'publish'
const options = formOptions({
  defaultValues: { details: { name: '' } },
  submitMeta: 'save' as Meta,
})

export class SubmitMetadata extends LitElement {
  form = new TanStackFormController(this, {
    ...options,
    onSubmit: ({ submitMeta }) => {
      expectTypeOf(submitMeta).toEqualTypeOf<Meta | undefined>()
    },
  })

  check() {
    const form: LitForm<typeof options> = this.form
    expectTypeOf(form.api.handleSubmit)
      .parameter(0)
      .toEqualTypeOf<Meta | undefined>()
    form.api.handleSubmit('publish')
    // @ts-expect-error Metadata cannot widen through a submission.
    form.api.handleSubmit('delete')
    this.form.update({
      defaultValues: options.defaultValues,
      onSubmit: ({ submitMeta }) => {
        expectTypeOf(submitMeta).toEqualTypeOf<Meta | undefined>()
      },
      onSubmitInvalid: ({ submitMeta }) => {
        expectTypeOf(submitMeta).toEqualTypeOf<Meta | undefined>()
      },
    })
    this.form.formGroup(
      {
        name: 'details',
        onSubmit: ({ submitMeta }) => {
          expectTypeOf(submitMeta).toEqualTypeOf<Meta | undefined>()
        },
        onSubmitInvalid: ({ submitMeta }) => {
          expectTypeOf(submitMeta).toEqualTypeOf<Meta | undefined>()
        },
      },
      (group) => {
        expectTypeOf(group.handleSubmit)
          .parameter(0)
          .toEqualTypeOf<Meta | undefined>()
        group.field({ name: 'name' }, (field) => {
          expectTypeOf(field.form.handleSubmit)
            .parameter(0)
            .toEqualTypeOf<Meta | undefined>()
          return null
        })
        return null
      },
    )
  }
}
