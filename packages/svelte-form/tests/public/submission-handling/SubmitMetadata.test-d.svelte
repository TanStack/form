<script lang="ts">
  import { expectTypeOf } from 'vitest'
  import { createForm, createFormHook } from '../../../src'
  import type { SvelteForm } from '../../../src'

  type Meta = 'save' | 'publish'
  const expectedMeta = undefined as Meta | undefined
  const expectedSubmitMeta = 'save' as Meta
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
  const form = createForm(() => ({
    ...options,
    onSubmit: ({ submitMeta }) => {
      expectTypeOf(submitMeta).toEqualTypeOf<Meta>()
    },
    onSubmitInvalid: ({ submitMeta }) => {
      expectTypeOf(submitMeta).toEqualTypeOf<Meta>()
    },
  }))
  const app = useAppForm(() => options)
  expectTypeOf(app.handleSubmit).parameter(0).toEqualTypeOf<Meta | undefined>()
  expectTypeOf<SvelteForm<typeof options>['handleSubmit']>()
    .parameter(0)
    .toEqualTypeOf<Meta | undefined>()
  // @ts-expect-error Submit calls cannot widen the metadata type.
  form.handleSubmit('delete')
</script>

<form.FormGroup
  name="details"
  validators={[
    {
      run: ({ submitMeta }) => {
        expectTypeOf(submitMeta).toEqualTypeOf(expectedMeta)
        return null
      },
    },
  ]}
  onSubmit={({ submitMeta }) => {
    expectTypeOf(submitMeta).toEqualTypeOf(expectedSubmitMeta)
  }}
  onSubmitInvalid={({ submitMeta }) => {
    expectTypeOf(submitMeta).toEqualTypeOf(expectedSubmitMeta)
  }}
>
  {#snippet children(group)}
    {expectTypeOf(group.handleSubmit).parameter(0).toEqualTypeOf(expectedMeta)}
    <group.Field
      name="name"
      validators={[
        {
          run: ({ submitMeta }) => {
            expectTypeOf(submitMeta).toEqualTypeOf(expectedMeta)
            return null
          },
        },
      ]}
      listeners={[
        {
          triggers: ['submit'],
          run: ({ submitMeta }) => {
            expectTypeOf(submitMeta).toEqualTypeOf(expectedMeta)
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
