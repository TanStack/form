<svelte:options runes />

<script lang="ts">
  import { appForm } from './app-form.svelte.js'
  import { ChoiceField } from './choice-field.js'
  import { ErrorsField, GuestFields } from './form-bound-fields.js'
  import { NumberField } from './form-field-components.js'
  import NamedInput from './NamedInput.svelte'

  const builds = [
    { value: 'railpack', label: 'Railpack', os: 'linux' },
    { value: 'dockerfile', label: 'Dockerfile', os: 'any' },
  ] as const

  const form = appForm.useAppForm(() => ({
    defaultValues: {
      name: 'Tony',
      age: 30,
      build: 'railpack' as 'railpack' | 'dockerfile',
      guest: { name: 'Pepper' },
      guests: [{ name: 'Happy' }],
    },
    fieldComponents: { NumberField, ChoiceField, ErrorsField, NamedInput },
  }))
  let typed = $state('')
</script>

<form.inputs.TextField name="name" label="Name" />
<form.NumberField name="age" label="Age" />
<form.NamedInput name="name" bind:value={typed} />
<span data-testid="typed">{typed}</span>
<form.ChoiceField name="build" options={builds}>
  {#snippet label(option)}{option.label} on {option.os}{/snippet}
</form.ChoiceField>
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
