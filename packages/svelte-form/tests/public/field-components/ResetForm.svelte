<script lang="ts">
  import type { TanStackForm } from '../../../src/index.js'

  const { form }: { form: TanStackForm } = $props()

  export function reset() {
    form.reset()
  }
</script>
