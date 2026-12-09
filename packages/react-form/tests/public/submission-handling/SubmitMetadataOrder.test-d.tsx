import { expectTypeOf } from 'vitest'
import { formOptions, useForm } from '../../../src'

type Meta = { intent: 'save' | 'publish' }

export function MetadataAfterCallbacks() {
  const form = useForm({
    defaultValues: { title: '' },
    validators: [
      {
        triggers: ['change'],
        skipOnSubmit: ({ submitMeta }) => {
          expectTypeOf(submitMeta).toEqualTypeOf<Meta | undefined>()
          return false
        },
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
        triggers: ['submit'],
        run: (context) => {
          if (context.event === 'submit') {
            expectTypeOf(context.submitMeta).toEqualTypeOf<Meta>()
          } else {
            expectTypeOf(context.submitMeta).toBeUndefined()
          }
        },
      },
    ],
    onSubmit: ({ submitMeta }) => {
      expectTypeOf(submitMeta).toEqualTypeOf<Meta>()
    },
    onSubmitInvalid: ({ submitMeta }) => {
      expectTypeOf(submitMeta).toEqualTypeOf<Meta>()
    },
    submitMeta: { intent: 'save' } as Meta,
  })
  expectTypeOf(form.handleSubmit).parameter(0).toEqualTypeOf<Meta | undefined>()
  // @ts-expect-error Earlier callbacks do not widen the inferred metadata.
  form.handleSubmit({ intent: 'delete' })
  return null
}

const options = formOptions({
  defaultValues: { title: '' },
  validators: [
    {
      run: ({ submitMeta }) => {
        expectTypeOf(submitMeta).toEqualTypeOf<Meta>()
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
  submitMeta: { intent: 'save' } as Meta,
})

export function SharedMetadataAfterCallbacks() {
  const form = useForm(options)
  expectTypeOf(form.handleSubmit).parameter(0).toEqualTypeOf<Meta | undefined>()
  return null
}
