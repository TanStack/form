<script lang="ts">
  import type { guestFieldGroup } from './form-bound-fields.js'

  export interface Props {
    fields: (typeof guestFieldGroup)['fields']
  }

  const { fields }: Props = $props()
</script>

<fields.inputs.TextField name="name" label="Logical" />
