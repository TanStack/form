<script lang="ts">
  import type { SvelteForm } from '@tanstack/svelte-form'

  const { form, label }: { form: SvelteForm; label: string } = $props()
</script>

<button type="submit" disabled={form.state.isSubmitting}>{label}</button>
