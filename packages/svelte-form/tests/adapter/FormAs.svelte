<svelte:options runes />

<script lang="ts">
  import { createForm } from '../../src/index.js'

  const { onSubmit }: { onSubmit: (value: unknown) => void } = $props()

  const form = createForm(() => ({
    defaultValues: { name: 'Tony', guest: { name: 'Pepper' } },
    onSubmit: ({ value }) => onSubmit(value),
  }))
</script>

<form {...form.as('form')}>
  <form.Field name="name">
    {#snippet children(field)}
      <input
        aria-label="Name"
        required
        value={field.value}
        oninput={(event) => field.handleChange(event.currentTarget.value)}
      />
    {/snippet}
  </form.Field>
  <button type="submit">Save</button>
  <button type="reset">Reset</button>
</form>

<form.FormGroup name="guest" onSubmit={({ value }) => onSubmit(value)}>
  {#snippet children(group)}
    <form {...group.as('form')}>
      <button type="submit">Save guest</button>
    </form>
  {/snippet}
</form.FormGroup>
