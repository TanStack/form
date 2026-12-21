<svelte:options runes />

<script lang="ts">
  import { appForm, guestOptions, setGuestForm } from './app-form.svelte.js'
  import GuestName from './GuestName.svelte'

  const form = appForm.createAppForm(() => guestOptions)
  setGuestForm(form)
  let label = $state('Name')
</script>

<form.FormGroup name="guest">
  {#snippet children(group)}
    <group.Field name="name">
      {#snippet children(field)}
        <field.inputs.TextField {label} />
      {/snippet}
    </group.Field>
  {/snippet}
</form.FormGroup>
<form.Summary />
<GuestName />
<button type="button" onclick={() => (label = 'Guest name')}>
  Update label
</button>
