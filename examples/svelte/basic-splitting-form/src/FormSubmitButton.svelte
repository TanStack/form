<script lang="ts">
  import type { TanStackForm } from '@tanstack/svelte-form'

  const { form }: { form: TanStackForm } = $props()
</script>

<button
  type="submit"
  disabled={!form.state.canSubmit || form.state.isSubmitting}
>
  {form.state.isSubmitting ? '...' : 'Submit'}
</button>
