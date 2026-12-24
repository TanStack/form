<script lang="ts">
  import { createFormHook, getFormHookHelpers } from '../../../src/index.js'
  import Bio from './Bio.svelte'
  import DatePicker from './DatePicker.svelte'
  import FieldSummary from './FieldSummary.svelte'

  const register = getFormHookHelpers().fieldComponent.strict()
  const { createAppForm } = createFormHook({
    fieldComponents: {
      Summary: register({ component: FieldSummary, replaceProperty: 'field' }),
    },
  })
  const date = register({ component: DatePicker, replaceProperty: 'field' })
  const bio = register({ component: Bio, replaceProperty: 'field' })
  const booking = createAppForm(() => ({
    defaultValues: { arrival: '2026-01-01', departure: '2026-01-02' },
    fieldComponents: { Input: date },
  }))
  const profile = createAppForm(() => ({
    defaultValues: { bio: 'Writer' },
    fieldComponents: { Input: bio },
  }))

  let name = $state<'arrival' | 'departure'>('arrival')
  let picker: ReturnType<typeof date>
</script>

<booking.Field {name}>
  {#snippet children(field)}
    <field.Input bind:this={picker} />
    <field.Summary />
  {/snippet}
</booking.Field>
<button onclick={() => (name = 'departure')}>Edit departure</button>
<button onclick={() => picker.clear()}>Clear date</button>

<profile.Field name="bio">
  {#snippet children(field)}
    <field.Input />
    <field.Summary />
  {/snippet}
</profile.Field>
