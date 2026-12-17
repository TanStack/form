<script lang="ts">
  import type { SvelteFormField } from '../../src/index.js'

  const {
    field,
    label,
  }: { field: SvelteFormField<string>; label: string } = $props()
</script>

<span data-testid="app-field">{label}:{field.name}:{field.value}</span>
