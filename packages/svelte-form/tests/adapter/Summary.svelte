<script lang="ts">
  import type { TanStackForm } from '../../src/index.js'

  const { form }: { form: TanStackForm } = $props()
</script>

<span data-testid="summary">{JSON.stringify(form.state.values)}</span>
