<script lang="ts">
  import type { SvelteFormField } from '../../../src/index.js'

  const { field }: { field: SvelteFormField<string> } = $props()
</script>

<output aria-label={field.name}>{field.value || 'Empty'}</output>
