<script lang="ts">
  import type { SvelteFormField } from '../../../src/index.js'

  const { field }: { field: SvelteFormField<Array<string>> } = $props()
  let added = $state(0)
</script>

<button type="button" onclick={() => field.pushValue(`Item ${++added}`)}>
  Add item ({added} added)
</button>
