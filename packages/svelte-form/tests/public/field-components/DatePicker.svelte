<script lang="ts">
  import type { SvelteFormField } from '../../../src/index.js'

  const { field }: { field: SvelteFormField<string> } = $props()

  export function clear() {
    field.handleChange('')
  }
</script>

<input
  type="date"
  aria-label={field.name}
  value={field.value}
  oninput={(event) => field.handleChange(event.currentTarget.value)}
/>
