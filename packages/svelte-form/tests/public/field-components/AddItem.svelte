<script lang="ts">
  import type { FormField } from '../../../src/index.js'

  const { field }: { field: FormField<Array<string>> } = $props()
  let added = $state(0)
</script>

<button type="button" onclick={() => field.pushValue(`Item ${++added}`)}>
  Add item ({added} added)
</button>
