<script lang="ts">
  import { expectTypeOf } from 'vitest'
  import { appForm } from '../../adapter/app-form.svelte.js'
  import type { SvelteForm } from '../../../src/index.js'
  import type { StandardSchemaV1 } from '@tanstack/form-core'
  import {
    NumberField,
    sharedOptions,
  } from '../../adapter/form-field-components.js'

  const withNumber = appForm.createAppForm(() => ({
    defaultValues: { name: '', age: 0 },
    fieldComponents: { numbers: { NumberField } },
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
  // The schema helpers keep the field components of a form.
  const schema = {} as StandardSchemaV1<{ age: number }>
  const strict = appForm.createAppForm(() =>
    appForm.appFormOptions.strictSchema(schema, {
      defaultValues: { age: 0 },
      fieldComponents: { NumberField },
    }),
  )
</script>

<withNumber.Field name="age">
  {#snippet children(field)}
    {expectTypeOf(field.numbers).toHaveProperty('NumberField')}
  {/snippet}
</withNumber.Field>
<withNumber.Field name="name">
  {#snippet children(field)}
    {expectTypeOf(field.inputs).toHaveProperty('TextField')}
    {expectTypeOf(field.numbers).not.toHaveProperty('NumberField')}
  {/snippet}
</withNumber.Field>
<withoutNumber.Field name="age">
  {#snippet children(field)}
    {expectTypeOf(field).not.toHaveProperty('numbers')}
  {/snippet}
</withoutNumber.Field>
<shared.Field name="age">
  {#snippet children(field)}
    {expectTypeOf(field).toHaveProperty('NumberField')}
  {/snippet}
</shared.Field>
<strict.Field name="age">
  {#snippet children(field)}
    {expectTypeOf(field).toHaveProperty('NumberField')}
  {/snippet}
</strict.Field>
