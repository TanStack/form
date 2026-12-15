<svelte:options runes />

<script lang="ts">
  import { createForm } from '../../src/index.js'

  interface Props {
    onSuccessRead?: () => void
  }

  const { onSuccessRead }: Props = $props()

  const form = createForm(() => ({
    defaultValues: { name: '' },
    onSubmit: () => {},
  }))
  const length = $derived(form.state.values.name.length)
  $effect(() => {
    void form.state.isSubmitSuccessful
    onSuccessRead?.()
  })
</script>

<form.Field name="name">
  {#snippet children(field)}
    <label>
      Name
      <input
        value={field.value}
        oninput={(event) => field.handleChange(event.currentTarget.value)}
      />
    </label>
  {/snippet}
</form.Field>
<span data-testid="length">{length}</span>
<span data-testid="submitted">{form.state.isSubmitSuccessful}</span>
<button type="button" onclick={() => form.handleSubmit()}>Submit</button>
