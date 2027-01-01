<script lang="ts">
  import type { FormField } from '../../../src/index.js'

  const { field }: { field: FormField<string> } = $props()
</script>

<textarea
  aria-label={field.name}
  value={field.value}
  oninput={(event) => field.handleChange(event.currentTarget.value)}
></textarea>
