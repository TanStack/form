<script lang="ts">
  import { expectTypeOf } from 'vitest'
  import { appForm } from '../../adapter/app-form.svelte.js'
  import type { SvelteForm } from '../../../src/index.js'
  import {
    NumberField,
    sharedOptions,
  } from '../../adapter/form-field-components.js'

  const withNumber = appForm.createAppForm(() => ({
    defaultValues: { name: '', age: 0 },
    fieldComponents: { NumberField },
  }))
  const withoutNumber = appForm.createAppForm(() => ({
    defaultValues: { name: '', age: 0 },
  }))
  // A form of the hook keeps its registered form components.
  expectTypeOf<SvelteForm<typeof appForm.appFormOptions>>().toHaveProperty(
    'Summary',
  )
  const shared = appForm.createAppForm(() => ({
    ...sharedOptions,
    onSubmit: () => {},
  }))
</script>

<withNumber.Field name="age">
  {#snippet children(field)}
    {expectTypeOf(field).toHaveProperty('NumberField')}
  {/snippet}
</withNumber.Field>
<withNumber.Field name="name">
  {#snippet children(field)}
    {expectTypeOf(field.inputs).toHaveProperty('TextField')}
    {expectTypeOf(field).not.toHaveProperty('NumberField')}
  {/snippet}
</withNumber.Field>
<withoutNumber.Field name="age">
  {#snippet children(field)}
    {expectTypeOf(field).not.toHaveProperty('NumberField')}
  {/snippet}
</withoutNumber.Field>
<shared.Field name="age">
  {#snippet children(field)}
    {expectTypeOf(field).toHaveProperty('NumberField')}
  {/snippet}
</shared.Field>
