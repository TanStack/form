<script lang="ts">
  import type { ReadonlyFormField } from '../../src/index.js'

  const {
    field,
    label,
  }: { field: ReadonlyFormField<number>; label: string } = $props()
</script>

<span data-testid="number-field">{label}:{field.name}:{field.value}</span>
