<script lang="ts">
  import StringField from './StringField.svelte'
  import type { ProfileForm } from './sharedForm.js'

  const { form }: { form: ProfileForm } = $props()
</script>

<form.Field name="address.street">
  {#snippet children(field)}
    <StringField {field} label="Street" />
  {/snippet}
</form.Field>
<form.Field name="address.country">
  {#snippet children(field)}
    <StringField {field} label="Country" />
  {/snippet}
</form.Field>
