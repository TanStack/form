<script lang="ts">
  import type { SvelteForm } from '../../../src/index.js'

  const { form }: { form: SvelteForm } = $props()

  export function reset() {
    form.reset()
  }
</script>
