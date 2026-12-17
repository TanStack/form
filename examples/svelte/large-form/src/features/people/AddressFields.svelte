<script lang="ts">
  import type { PeopleForm } from './shared-form.js'

  const { form }: { form: PeopleForm } = $props()
</script>

<section>
  <h2>Address</h2>
  <form.TextField name="address.line1" label="Address Line 1" />
  <form.TextField name="address.line2" label="Address Line 2" />
  <form.TextField name="address.city" label="City" />
  <form.TextField name="address.state" label="State" />
  <form.TextField name="address.zip" label="ZIP Code" />
</section>
