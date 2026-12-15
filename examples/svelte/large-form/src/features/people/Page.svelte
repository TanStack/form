<script lang="ts">
  import { useAppForm } from '../../hooks/form.js'
  import AddressFields from './AddressFields.svelte'
  import { FieldGroupEmergencyContact } from './emergency-contact.js'
  import { peopleFormOpts } from './shared-form.js'

  const form = useAppForm(() => ({
    ...peopleFormOpts,
    onSubmit: ({ value }) => {
      alert(JSON.stringify(value, null, 2))
    },
  }))
</script>

<form
  onsubmit={(event) => {
    event.preventDefault()
    form.handleSubmit().catch(console.error)
  }}
>
  <h1>Personal Information</h1>
  <form.TextField name="fullName" label="Full Name" />
  <form.TextField name="email" label="Email" />
  <form.TextField name="phone" label="Phone" />
  <AddressFields {form} />
  <h2>Emergency Contact</h2>
  <FieldGroupEmergencyContact
    {form}
    fields={{
      fullName: 'emergencyContact.fullName',
      phone: 'emergencyContact.phone',
    }}
  />
  <form.SubscribeButton label="Submit" />
</form>
