<script lang="ts">
  import { expectTypeOf } from 'vitest'
  import { createFormHook, getFormHookHelpers } from '../../../src/index.js'
  import Bio from './Bio.svelte'
  import FieldSummary from './FieldSummary.svelte'

  const { fieldComponent } = getFormHookHelpers()
  const { createAppForm } = createFormHook({
    fieldComponents: {
      Editor: fieldComponent.loose()({
        component: Bio,
        replaceProperty: 'field',
      }),
      Reader: fieldComponent.loose()({
        component: FieldSummary,
        replaceProperty: 'field',
      }),
      Admin: fieldComponent.loose<'admin'>()({
        component: FieldSummary,
        replaceProperty: 'field',
      }),
    },
  })
  const form = createAppForm(() => ({
    defaultValues: {
      name: '',
      role: 'admin' as const,
      other: undefined as unknown,
    },
  }))
</script>

<form.Field name="name">
  {#snippet children(field)}
    <field.Editor />
    <field.Reader />
    {expectTypeOf(field).not.toHaveProperty('Admin')}
  {/snippet}
</form.Field>

<form.Field name="role">
  {#snippet children(field)}
    <field.Reader />
    <field.Admin />
    {expectTypeOf(field).not.toHaveProperty('Editor')}
  {/snippet}
</form.Field>

<form.Field name="other">
  {#snippet children(field)}
    {expectTypeOf(field).not.toHaveProperty('Reader')}
  {/snippet}
</form.Field>
