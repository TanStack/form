<script lang="ts">
  import { createForm } from '../../../src/index.js'

  const { onUnmount }: { onUnmount: (name: string) => void } = $props()
  const form = createForm(() => ({
    defaultValues: { firstName: '', lastName: '' },
  }))
  let name = $state<'firstName' | 'lastName'>('firstName')
  let mounts = $state(0)
</script>

<form.Field
  {name}
  listeners={[
    { triggers: ['mount'], run: () => mounts++ },
    { triggers: ['unmount'], run: ({ fieldApi }) => onUnmount(fieldApi.name) },
  ]}
>
  {#snippet children()}{/snippet}
</form.Field>
<output>{mounts}</output>
<button onclick={() => (name = 'lastName')}>Edit last name</button>
