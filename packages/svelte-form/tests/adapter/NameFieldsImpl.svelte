<script lang="ts">
  import type { nameFields } from './field-definition.js'

  export interface Props {
    fields: typeof nameFields
  }

  const { fields }: Props = $props()
</script>

<fields.Field name="name">
  {#snippet children(field)}
    <span data-testid="logical-field">{field.name}:{field.value}</span>
  {/snippet}
</fields.Field>
<span data-testid="logical-value">{fields.value.name}</span>
<span data-testid="logical-items">{fields.value.items.join(',')}</span>
<span data-testid="logical-dirty">{fields.state.isDirty}</span>
<button type="button" onclick={() => fields.setFieldValue('name', 'Updated')}>
  Update logical
</button>
<button type="button" onclick={() => fields.moveFieldValue('items', 0, 2)}>
  Move logical item
</button>
