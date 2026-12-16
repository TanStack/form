<script lang="ts">
  import { appForm } from '../../adapter/app-form.svelte.js'
  import type { SvelteForm } from '../../../src/index.js'
  const form = appForm.useAppForm(() => ({ defaultValues: { name: '' } }))
  const any: SvelteForm<typeof appForm.appFormOptions> = form
</script>
