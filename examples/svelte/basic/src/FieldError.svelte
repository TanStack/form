<script lang="ts">
  import type { SvelteFormField } from '@tanstack/svelte-form'

  const { field }: { field: SvelteFormField } = $props()
</script>

<small
  role={field.meta.isInvalid ? 'alert' : undefined}
  aria-live="polite"
>
  {field.errors.map((error) => error.message).join('\n')}
</small>
