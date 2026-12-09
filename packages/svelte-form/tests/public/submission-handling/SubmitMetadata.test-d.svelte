<script lang="ts">
  import { expectTypeOf } from 'vitest'
  import { createForm, createFormHook } from '../../../src'
  import type { SvelteForm } from '../../../src'

  type Meta = 'save' | 'publish'
  const expectedMeta = undefined as Meta | undefined
  const { useAppForm, appFormOptions } = createFormHook({
    fieldComponents: {},
    formComponents: {},
  })
  const options = appFormOptions({
    defaultValues: { details: { name: '' } },
    submitMeta: 'save' as Meta,
  })
  const form = createForm(() => ({
    ...options,
    onSubmit: ({ submitMeta }) => {
      expectTypeOf(submitMeta).toEqualTypeOf<Meta | undefined>()
    },
    onSubmitInvalid: ({ submitMeta }) => {
      expectTypeOf(submitMeta).toEqualTypeOf<Meta | undefined>()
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
  onSubmit={({ submitMeta }) => {
    expectTypeOf(submitMeta).toEqualTypeOf(expectedMeta)
  }}
  onSubmitInvalid={({ submitMeta }) => {
    expectTypeOf(submitMeta).toEqualTypeOf(expectedMeta)
  }}
>
  {#snippet children(group)}
    {expectTypeOf(group.handleSubmit).parameter(0).toEqualTypeOf(expectedMeta)}
    <group.Field name="name">
      {#snippet children(field)}
        {expectTypeOf(field.form.handleSubmit)
          .parameter(0)
          .toEqualTypeOf(expectedMeta)}
      {/snippet}
    </group.Field>
  {/snippet}
</form.FormGroup>
