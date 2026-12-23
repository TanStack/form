<script lang="ts">
  import type { SvelteForm } from '../../src/index.js'

  const { form }: { form: SvelteForm } = $props()
</script>

<form.Subscribe selector={(state) => state.values}>
  {#snippet children(values)}
    <span data-testid="summary">{JSON.stringify(values)}</span>
  {/snippet}
</form.Subscribe>
