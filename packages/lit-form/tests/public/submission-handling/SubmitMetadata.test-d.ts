import { LitElement } from 'lit'
import { expectTypeOf } from 'vitest'
import { TanStackFormController, formOptions } from '../../../src/index.js'
import type { LitForm } from '../../../src/index.js'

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

export class SubmitMetadata extends LitElement {
  form = new TanStackFormController(this, {
    ...options,
    onSubmit: ({ submitMeta }) => {
      expectTypeOf(submitMeta).toEqualTypeOf<Meta>()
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
      ...options,
      onSubmit: ({ submitMeta }) => {
        expectTypeOf(submitMeta).toEqualTypeOf<Meta>()
      },
      onSubmitInvalid: ({ submitMeta }) => {
        expectTypeOf(submitMeta).toEqualTypeOf<Meta>()
      },
    })
    this.form.formGroup(
      {
        name: 'details',
        validators: [
          {
            run: ({ submitMeta }) => {
              expectTypeOf(submitMeta).toEqualTypeOf<Meta | undefined>()
              return null
            },
          },
        ],
        onSubmit: ({ submitMeta }) => {
          expectTypeOf(submitMeta).toEqualTypeOf<Meta>()
        },
        onSubmitInvalid: ({ submitMeta }) => {
          expectTypeOf(submitMeta).toEqualTypeOf<Meta>()
        },
      },
      (group) => {
        expectTypeOf(group.handleSubmit)
          .parameter(0)
          .toEqualTypeOf<Meta | undefined>()
        group.field(
          {
            name: 'name',
            validators: [
              {
                run: ({ submitMeta }) => {
                  expectTypeOf(submitMeta).toEqualTypeOf<Meta | undefined>()
                  return null
                },
              },
            ],
            listeners: [
              {
                triggers: ['submit'],
                run: ({ submitMeta }) => {
                  expectTypeOf(submitMeta).toEqualTypeOf<Meta | undefined>()
                },
              },
            ],
          },
          (field) => {
            expectTypeOf(field.form.handleSubmit)
              .parameter(0)
              .toEqualTypeOf<Meta | undefined>()
            return null
          },
        )
        return null
      },
    )
  }
}
