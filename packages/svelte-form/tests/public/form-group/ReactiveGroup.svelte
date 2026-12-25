<script lang="ts">
  import { createForm, createFormGroup } from '../../../src/index.js'

  interface Props {
    onValue: (value: unknown) => void
    onAttempts: (attempts: number) => void
  }

  const { onValue, onAttempts }: Props = $props()
  const form = createForm(() => ({
    defaultValues: { guest: { name: 'Tony' } },
  }))
  let sameGroup = $state(false)
  const group = createFormGroup(() => ({
    form,
    name: 'guest',
    onSubmit: ({ groupApi }) => {
      sameGroup = groupApi === group
    },
  }))
  const initialState = group.state

  $effect(() => {
    onValue(group.value)
  })
  $effect(() => {
    onAttempts(group.state.submissionAttempts)
  })
</script>

<button type="button" onclick={() => form.setFieldValue('guest.name', 'Luca')}>
  Rename guest
</button>
<button type="button" onclick={() => group.handleSubmit()}>Submit guest</button>
{#if initialState.isSubmitSuccessful}
  <output>
    {initialState === group.state ? 'Same state' : 'New state'}
    {sameGroup ? 'Same group' : 'New group'}
  </output>
{/if}
