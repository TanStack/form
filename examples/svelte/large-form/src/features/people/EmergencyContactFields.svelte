<script lang="ts">
  import type { emergencyContactFields } from './emergency-contact.js'

  export interface Props {
    fields: typeof emergencyContactFields
  }

  const { fields }: Props = $props()
</script>

<fields.TextField name="fullName" label="Full Name" />
<fields.TextField name="phone" label="Phone" />
