import { expectTypeOf } from 'vitest'
import { formOptions, useForm } from '../../../src'

type Meta = { intent: 'save' | 'publish' }

export function MetadataAfterCallbacks() {
  const form = useForm({
    defaultValues: { title: '' },
    validators: [
      {
        triggers: ['change'],
        skipOnSubmit: ({ meta }) => {
          expectTypeOf(meta).toEqualTypeOf<Meta | undefined>()
          return false
        },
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
        triggers: ['submit'],
        run: (context) => {
          if (context.event === 'submit') {
            expectTypeOf(context.meta).toEqualTypeOf<Meta>()
          } else {
            expectTypeOf(context.meta).toBeUndefined()
          }
        },
      },
    ],
    onSubmit: ({ meta }) => {
      expectTypeOf(meta).toEqualTypeOf<Meta>()
    },
    onSubmitInvalid: ({ meta }) => {
      expectTypeOf(meta).toEqualTypeOf<Meta>()
    },
    onSubmitMeta: { intent: 'save' } as Meta,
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
      run: ({ meta }) => {
        expectTypeOf(meta).toEqualTypeOf<Meta>()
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
  onSubmitMeta: { intent: 'save' } as Meta,
})

export function SharedMetadataAfterCallbacks() {
  const form = useForm(options)
  expectTypeOf(form.handleSubmit).parameter(0).toEqualTypeOf<Meta | undefined>()
  return null
}
