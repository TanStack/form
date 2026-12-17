<script lang="ts">
  import type { SvelteForm } from '@tanstack/svelte-form'

  const { form, label }: { form: SvelteForm; label: string } = $props()
</script>

<form.Subscribe selector={(state) => state.isSubmitting}>
  {#snippet children(isSubmitting)}
    <button type="submit" disabled={isSubmitting}>{label}</button>
  {/snippet}
</form.Subscribe>
