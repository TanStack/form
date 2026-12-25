<script lang="ts">
  import type { SvelteForm } from '../../src/index.js'

  const { form }: { form: SvelteForm } = $props()
</script>

<span data-testid="summary">{JSON.stringify(form.state.values)}</span>
