<svelte:options runes />

<script lang="ts">
  import {
    appForm,
    guestOptions,
    setGuestForm,
    setOtherGuestForm,
  } from './app-form.svelte.js'
  import GuestName from './GuestName.svelte'

  const form = appForm.createAppForm(() => guestOptions)
  // Another pair's setter does not change what `getGuestForm` reads.
  setGuestForm(form)
  setOtherGuestForm(
    appForm.createAppForm(() => ({ defaultValues: { guest: { name: 'Other' } } })),
  )

  let count = $state(0)
</script>

<GuestName />
<form.Counter bind:count />
<span data-testid="count">{count}</span>
