import { expectTypeOf } from 'vitest'
import { createFormHook, formOptions, useForm } from '../../../src'
import type { PreactForm } from '../../../src'

type Meta = 'save' | 'publish'
const { useAppForm, appFormOptions } = createFormHook({
  fieldComponents: {},
  formComponents: {},
})
const options = appFormOptions({
  defaultValues: { details: { name: '' } },
  submitMeta: 'save' as Meta,
})
expectTypeOf<PreactForm<typeof options>['handleSubmit']>()
  .parameter(0)
  .toEqualTypeOf<Meta | undefined>()

export function SubmitMetadata() {
  const form = useForm(
    formOptions({
      ...options,
      onSubmit: ({ submitMeta }) => {
        expectTypeOf(submitMeta).toEqualTypeOf<Meta | undefined>()
      },
      onSubmitInvalid: ({ submitMeta }) => {
        expectTypeOf(submitMeta).toEqualTypeOf<Meta | undefined>()
      },
    }),
  )
  const app = useAppForm(options)
  expectTypeOf(app.handleSubmit).parameter(0).toEqualTypeOf<Meta | undefined>()
  // @ts-expect-error Submit calls cannot widen the metadata type.
  form.handleSubmit('delete')
  return (
    <form.FormGroup
      name="details"
      onSubmit={({ submitMeta }) => {
        expectTypeOf(submitMeta).toEqualTypeOf<Meta | undefined>()
      }}
      onSubmitInvalid={({ submitMeta }) => {
        expectTypeOf(submitMeta).toEqualTypeOf<Meta | undefined>()
      }}
    >
      {(group) => {
        expectTypeOf(group.handleSubmit)
          .parameter(0)
          .toEqualTypeOf<Meta | undefined>()
        return (
          <group.Field name="name">
            {(field) => {
              expectTypeOf(field.form.handleSubmit)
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
