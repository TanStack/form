<script lang="ts">
  import type { ReadonlyFormField } from '../../../src/index.js'

  const { field }: { field: ReadonlyFormField<string> } = $props()
</script>

<output aria-label={field.name}>{field.value || 'Empty'}</output>
