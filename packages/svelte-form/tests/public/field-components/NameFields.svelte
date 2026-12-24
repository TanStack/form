<script module lang="ts">
  import { appForm } from '../../adapter/app-form.svelte.js'

  export const nameGroup = appForm.defineAppFieldGroup(({ strict }) => ({
    name: strict<string>(),
  }))
</script>

<script lang="ts">
  type Props = { fields: typeof nameGroup.fields } & (
    | { compact: true }
    | { compact: false; label: string }
  )

  const props: Props = $props()
</script>

<props.fields.Field name="name">
  {#snippet children(field)}
    <field.inputs.TextField label={props.compact ? 'Name' : props.label} />
  {/snippet}
</props.fields.Field>
