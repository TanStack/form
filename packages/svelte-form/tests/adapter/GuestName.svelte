<script lang="ts">
  import { getGuestForm } from './app-form.svelte.js'

  const form = getGuestForm()
</script>

<span data-testid="context-name">{form.getFieldValue('guest.name')}</span>
