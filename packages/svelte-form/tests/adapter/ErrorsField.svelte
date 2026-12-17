<script lang="ts">
  import type { SvelteFormField } from '../../src/index.js'

  const { field }: { field: SvelteFormField } = $props()
</script>

<span data-testid="errors-field"
  >{field.name}:{field.errors.map((error) => error.message).join(',')}</span
>
