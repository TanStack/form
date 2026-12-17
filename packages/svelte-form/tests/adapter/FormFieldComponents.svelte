<svelte:options runes />

<script lang="ts">
  import { appForm } from './app-form.svelte.js'
  import { NumberField, sharedOptions } from './form-field-components.js'

  const form = appForm.useAppForm(() => ({
    defaultValues: { name: 'Tony', age: 30 },
    // Joins the hook's `inputs` namespace.
    fieldComponents: { inputs: { NumberField } },
  }))
  const shared = appForm.useAppForm(() => sharedOptions)
</script>

<form.inputs.TextField name="name" label="Name" />
<form.inputs.NumberField name="age" label="Age" />
<shared.NumberField name="age" label="Shared age" />
