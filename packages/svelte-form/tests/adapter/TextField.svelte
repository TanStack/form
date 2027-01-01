<script lang="ts">
  import type { ReadonlyFormField } from '../../src/index.js'

  const {
    field,
    label,
  }: { field: ReadonlyFormField<string>; label: string } = $props()
</script>

<span data-testid="app-field">{label}:{field.name}:{field.value}</span>
