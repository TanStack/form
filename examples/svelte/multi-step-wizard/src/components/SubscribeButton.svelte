<script lang="ts">
  import type { TanStackForm } from '@tanstack/svelte-form'

  const { form, label }: { form: TanStackForm; label: string } = $props()
</script>

<button type="submit" disabled={form.state.isSubmitting}>{label}</button>
