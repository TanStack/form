<svelte:options runes />

<script lang="ts">
  import { appForm } from './app-form.svelte.js'
  import { ErrorsField } from './form-bound-fields.js'
  import { NumberField } from './form-field-components.js'

  const form = appForm.useAppForm(() => ({
    defaultValues: {
      name: 'Tony',
      age: 30,
      guest: { name: 'Pepper' },
    },
    fieldComponents: { NumberField, ErrorsField },
  }))
</script>

<form.inputs.TextField name="name" label="Name" />
<form.NumberField name="age" label="Age" />
<form.ErrorsField
  name="age"
  validators={[
    { triggers: ['mount'], run: () => 'Too young' },
  ]}
/>
<form.FormGroup name="guest">
  {#snippet children(group)}
    <group.inputs.TextField name="name" label="Guest" />
  {/snippet}
</form.FormGroup>
