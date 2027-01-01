<script lang="ts">
  import type { ReadonlyFormField } from '@tanstack/svelte-form'

  const { field }: { field: ReadonlyFormField } = $props()
</script>

<small
  role={field.meta.isInvalid ? 'alert' : undefined}
  aria-live="polite"
>
  {field.errors.map((error) => error.message).join('\n')}
</small>
