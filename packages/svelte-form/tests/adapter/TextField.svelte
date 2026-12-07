<script lang="ts">
  import type { SvelteFormField } from '../../src/index.js'

  interface Props {
    field: SvelteFormField<string>
    label: string
  }

  const { field, label }: Props = $props()
</script>

<span data-testid="app-field">{label}:{field.name}:{field.value}</span>
