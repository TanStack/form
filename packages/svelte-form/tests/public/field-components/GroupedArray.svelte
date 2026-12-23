<script lang="ts">
  import { createFormHook, getFormHookHelpers } from '../../../src/index.js'
  import AddItem from './AddItem.svelte'

  const { fieldComponent } = getFormHookHelpers()
  const { createAppForm } = createFormHook({})
  const form = createAppForm(() => ({
    defaultValues: { order: { items: ['First'] } },
    fieldComponents: {
      AddItem: fieldComponent.strict()({
        component: AddItem,
        replaceProperty: 'field',
      }),
    },
    validators: [
      {
        triggers: ['mount'],
        run: () => ({ fields: { 'order.items': 'Add another item' } }),
      },
    ],
  }))
</script>

<form.FormGroup name="order">
  {#snippet children(group)}
    <group.ArrayField name="items" subscribeToMeta>
      {#snippet children(field)}
        <field.AddItem />
        <output>{field.value.join(', ')}</output>
        {#each field.errors as error}
          <span>{error.message}</span>
        {/each}
      {/snippet}
    </group.ArrayField>
  {/snippet}
</form.FormGroup>
<button type="button" onclick={() => form.reset()}>Reset</button>
