<svelte:options runes />

<script lang="ts">
  import { appForm, guestOptions, setGuestForm } from './app-form.svelte.js'
  import GuestName from './GuestName.svelte'

  const form = appForm.useAppForm(() => guestOptions)
  setGuestForm(form)
  let label = $state('Name')
</script>

<form.FormGroup name="guest">
  {#snippet children(group)}
    <group.inputs.TextField name="name" {label} />
  {/snippet}
</form.FormGroup>
<form.Summary />
<GuestName />
<button type="button" onclick={() => (label = 'Guest name')}>
  Update label
</button>
