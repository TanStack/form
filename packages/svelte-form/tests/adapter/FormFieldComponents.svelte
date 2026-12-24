<svelte:options runes />

<script lang="ts">
  import { appForm } from './app-form.svelte.js'
  import { NumberField, sharedOptions } from './form-field-components.js'

  const form = appForm.createAppForm(() => ({
    defaultValues: { name: 'Tony', age: 30 },
    fieldComponents: { numbers: { NumberField } },
  }))
  const shared = appForm.createAppForm(() => sharedOptions)
</script>

<form.Field name="name">
  {#snippet children(field)}
    <field.inputs.TextField label="Name" />
  {/snippet}
</form.Field>
<form.Field name="age">
  {#snippet children(field)}
    <field.numbers.NumberField label="Age" />
  {/snippet}
</form.Field>
<shared.Field name="age">
  {#snippet children(field)}
    <field.NumberField label="Shared age" />
  {/snippet}
</shared.Field>
<form.Summary />
<shared.Summary />
