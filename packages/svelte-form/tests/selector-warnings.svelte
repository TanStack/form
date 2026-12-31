<svelte:options runes />

<script lang="ts">
  import { createForm } from '../src/index.js'

  const form = createForm(() => ({
    defaultValues: {
      firstName: '',
    },
  }))

  const errorMap = form.useSelector((state) => state.errorMap)
</script>

<form>
  <form.Field name="firstName">
    {#snippet children(field)}
      <input
        data-testid="firstName"
        value={field.state.value}
        oninput={(e: Event) =>
          field.handleChange((e.target as HTMLInputElement).value)}
      />
    {/snippet}
  </form.Field>
  <pre data-testid="error-map">{JSON.stringify(errorMap.current)}</pre>
</form>
