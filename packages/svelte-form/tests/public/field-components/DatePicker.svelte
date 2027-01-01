<script lang="ts">
  import type { FormField } from '../../../src/index.js'

  const { field }: { field: FormField<string> } = $props()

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
