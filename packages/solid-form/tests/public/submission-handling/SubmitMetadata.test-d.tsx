import { expectTypeOf } from 'vitest'
import { createForm, createFormHook, formOptions } from '../../../src'
import type { SolidForm } from '../../../src'

type Meta = 'save' | 'publish'
const { useAppForm, appFormOptions } = createFormHook({
  fieldComponents: {},
  formComponents: {},
})
const options = appFormOptions({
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
expectTypeOf<SolidForm<typeof options>['handleSubmit']>()
  .parameter(0)
  .toEqualTypeOf<Meta | undefined>()

export function SubmitMetadata() {
  const form = createForm(() =>
    formOptions({
      ...options,
      onSubmit: ({ submitMeta }) => {
        expectTypeOf(submitMeta).toEqualTypeOf<Meta>()
      },
      onSubmitInvalid: ({ submitMeta }) => {
        expectTypeOf(submitMeta).toEqualTypeOf<Meta>()
      },
    }),
  )
  const app = useAppForm(() => options)
  expectTypeOf(app.handleSubmit).parameter(0).toEqualTypeOf<Meta | undefined>()
  // @ts-expect-error Submit calls cannot widen the metadata type.
  form.handleSubmit('delete')
  return (
    <form.FormGroup
      name="details"
      validators={[
        {
          run: (context) => {
            if (context.event === 'submit')
              expectTypeOf(context.submitMeta).toEqualTypeOf<Meta>()
            else expectTypeOf(context.submitMeta).toBeUndefined()
            return null
          },
        },
      ]}
      onSubmit={({ submitMeta }) => {
        expectTypeOf(submitMeta).toEqualTypeOf<Meta>()
      }}
      onSubmitInvalid={({ submitMeta }) => {
        expectTypeOf(submitMeta).toEqualTypeOf<Meta>()
      }}
    >
      {(group) => {
        expectTypeOf(group().handleSubmit)
          .parameter(0)
          .toEqualTypeOf<Meta | undefined>()
        return (
          <group.Field
            name="name"
            validators={[
              {
                run: ({ submitMeta }) => {
                  expectTypeOf(submitMeta).toEqualTypeOf<Meta | undefined>()
                  return null
                },
              },
            ]}
            listeners={[
              {
                triggers: ['submit'],
                run: ({ submitMeta }) => {
                  expectTypeOf(submitMeta).toEqualTypeOf<Meta | undefined>()
                },
              },
            ]}
          >
            {(field) => {
              expectTypeOf(field().form.handleSubmit)
                .parameter(0)
                .toEqualTypeOf<Meta | undefined>()
              return null
            }}
          </group.Field>
        )
      }}
    </form.FormGroup>
  )
}
