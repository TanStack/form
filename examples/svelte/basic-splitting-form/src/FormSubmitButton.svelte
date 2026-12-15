<script lang="ts">
  import type { SvelteForm } from '@tanstack/svelte-form'

  const { form }: { form: SvelteForm } = $props()
</script>

<button
  type="submit"
  disabled={!form.state.canSubmit || form.state.isSubmitting}
>
  {form.state.isSubmitting ? '...' : 'Submit'}
</button>
