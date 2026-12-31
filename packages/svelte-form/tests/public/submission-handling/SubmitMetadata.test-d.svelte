<script lang="ts">
  import { expectTypeOf } from 'vitest'
  import { createForm, createFormHook } from '../../../src'
  import type { TanStackForm } from '../../../src'

  type Meta = 'save' | 'publish'
  const expectedMeta = undefined as Meta | undefined
  const expectedSubmitMeta = 'save' as Meta
  const { createAppForm, appFormOptions } = createFormHook({
    fieldComponents: {},
    formComponents: {},
  })
  const options = appFormOptions({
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
  const form = createForm(() => ({
    ...options,
    onSubmit: ({ meta }) => {
      expectTypeOf(meta).toEqualTypeOf<Meta>()
    },
    onSubmitInvalid: ({ meta }) => {
      expectTypeOf(meta).toEqualTypeOf<Meta>()
    },
  }))
  const app = createAppForm(() => options)
  expectTypeOf(app.handleSubmit).parameter(0).toEqualTypeOf<Meta | undefined>()
  expectTypeOf<TanStackForm<typeof options>['handleSubmit']>()
    .parameter(0)
    .toEqualTypeOf<Meta | undefined>()
  // @ts-expect-error Submit calls cannot widen the metadata type.
  form.handleSubmit('delete')
</script>

<form.FormGroup
  name="details"
  validators={[
    {
      run: ({ meta }) => {
        expectTypeOf(meta).toEqualTypeOf(expectedMeta)
        return null
      },
    },
  ]}
  onSubmit={({ meta }) => {
    expectTypeOf(meta).toEqualTypeOf(expectedSubmitMeta)
  }}
  onSubmitInvalid={({ meta }) => {
    expectTypeOf(meta).toEqualTypeOf(expectedSubmitMeta)
  }}
>
  {#snippet children(group)}
    {expectTypeOf(group.handleSubmit).parameter(0).toEqualTypeOf(expectedMeta)}
    <group.Field
      name="name"
      validators={[
        {
          run: ({ meta }) => {
            expectTypeOf(meta).toEqualTypeOf(expectedMeta)
            return null
          },
        },
      ]}
      listeners={[
        {
          triggers: ['submit'],
          run: ({ meta }) => {
            expectTypeOf(meta).toEqualTypeOf(expectedMeta)
          },
        },
      ]}
    >
      {#snippet children(field)}
        {expectTypeOf(field.form.handleSubmit)
          .parameter(0)
          .toEqualTypeOf(expectedMeta)}
      {/snippet}
    </group.Field>
  {/snippet}
</form.FormGroup>
