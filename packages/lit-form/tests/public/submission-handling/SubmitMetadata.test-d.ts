import { LitElement } from 'lit'
import { expectTypeOf, test } from 'vitest'
import { TanStackFormController, formOptions } from '../../../src/index.js'
import type { TanStackForm } from '../../../src/index.js'

type Meta = 'save' | 'publish'
const options = formOptions({
  defaultValues: { details: { name: '' } },
  onSubmitMeta: 'save' as Meta,
  validators: [
    {
      triggers: ['change'],
      run: (context) => {
        if (context.event === 'submit') {
          expectTypeOf(context.meta).toEqualTypeOf<Meta>()
        } else {
          expectTypeOf(context.meta).toBeUndefined()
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
          expectTypeOf(context.meta).toEqualTypeOf<Meta>()
        } else {
          expectTypeOf(context.meta).toBeUndefined()
        }
      },
    },
  ],
})

export class SubmitMetadata extends LitElement {
  form = new TanStackFormController(this, {
    ...options,
    onSubmit: ({ meta }) => {
      expectTypeOf(meta).toEqualTypeOf<Meta>()
    },
  })

  check() {
    const form: TanStackForm<typeof options> = this.form
    expectTypeOf(form.api.handleSubmit)
      .parameter(0)
      .toEqualTypeOf<Meta | undefined>()
    form.api.handleSubmit('publish')
    // @ts-expect-error Metadata cannot widen through a submission.
    form.api.handleSubmit('delete')
    this.form.update({
      ...options,
      onSubmit: ({ meta }) => {
        expectTypeOf(meta).toEqualTypeOf<Meta>()
      },
      onSubmitInvalid: ({ meta }) => {
        expectTypeOf(meta).toEqualTypeOf<Meta>()
      },
    })
    this.form.formGroup(
      {
        name: 'details',
        validators: [
          {
            run: ({ meta }) => {
              expectTypeOf(meta).toEqualTypeOf<Meta | undefined>()
              return null
            },
          },
        ],
        onSubmit: ({ meta }) => {
          expectTypeOf(meta).toEqualTypeOf<Meta>()
        },
        onSubmitInvalid: ({ meta }) => {
          expectTypeOf(meta).toEqualTypeOf<Meta>()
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
                run: ({ meta }) => {
                  expectTypeOf(meta).toEqualTypeOf<Meta | undefined>()
                  return null
                },
              },
            ],
            listeners: [
              {
                triggers: ['submit'],
                run: ({ meta }) => {
                  expectTypeOf(meta).toEqualTypeOf<Meta | undefined>()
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

test('preserves submission metadata in controller APIs', () => {
  expectTypeOf<SubmitMetadata['form']>().toExtend<
    TanStackForm<typeof options>
  >()
  expectTypeOf<SubmitMetadata['form']['api']['handleSubmit']>()
    .parameter(0)
    .toEqualTypeOf<Meta | undefined>()
})
