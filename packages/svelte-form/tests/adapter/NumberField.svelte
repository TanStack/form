<script lang="ts">
  import type { SvelteFormField } from '../../src/index.js'

  const {
    field,
    label,
  }: { field: SvelteFormField<number>; label: string } = $props()
</script>

<span data-testid="number-field">{label}:{field.name}:{field.value}</span>
