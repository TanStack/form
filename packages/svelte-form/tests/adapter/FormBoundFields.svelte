<svelte:options runes />

<script lang="ts">
  import { appForm } from './app-form.svelte.js'
  import { ErrorsField, GuestFields } from './form-bound-fields.js'
  import { NumberField } from './form-field-components.js'
  import NamedInput from './NamedInput.svelte'

  const form = appForm.useAppForm(() => ({
    defaultValues: {
      name: 'Tony',
      age: 30,
      guest: { name: 'Pepper' },
      guests: [{ name: 'Happy' }],
    },
    fieldComponents: { NumberField, ErrorsField, NamedInput },
  }))
  let typed = $state('')
</script>

<form.inputs.TextField name="name" label="Name" />
<form.NumberField name="age" label="Age" />
<form.NamedInput name="name" bind:value={typed} />
<span data-testid="typed">{typed}</span>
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
<form.ArrayField name="guests">
  {#snippet children(guests)}
    {#each guests.value as _, index (index)}
      <form.inputs.TextField name={`guests[${index}].name`} label="Listed" />
    {/each}
  {/snippet}
</form.ArrayField>
<GuestFields {form} fields={{ name: 'guest.name' }} />
