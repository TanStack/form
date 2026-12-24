<script lang="ts">
  import type { SvelteFormField } from '../../../src/index.js'

  const { field }: { field: SvelteFormField<string> } = $props()
</script>

<textarea
  aria-label={field.name}
  value={field.value}
  oninput={(event) => field.handleChange(event.currentTarget.value)}
></textarea>
