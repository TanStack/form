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
  // A kept state still reads the current values.
  const keptState = $derived(form.state)
  let writable = $state<boolean>()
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
<span data-testid="kept-submitted">{keptState.isSubmitSuccessful}</span>
{#if keptState.isSubmitSuccessful}
  <span data-testid="same-state">{keptState === form.state}</span>
{/if}
<button
  type="button"
  onclick={() => (writable = Reflect.set(form.state, 'isSubmitting', true))}
>
  Try changing isSubmitting
</button>
<span data-testid="writable">{writable}</span>
<button type="button" onclick={() => form.handleSubmit()}>Submit</button>
