<script lang="ts">
  import { expectTypeOf } from 'vitest'
  import { appForm } from '../../adapter/app-form.svelte.js'
  import { NumberField } from '../../adapter/form-field-components.js'
  import type { SvelteForm } from '../../../src/index.js'

  const form = appForm.useAppForm(() => ({
    defaultValues: {
      name: '',
      age: 0,
      guest: { name: '' },
    },
    fieldComponents: { NumberField },
  }))
  const target = document.body

  new form.inputs.TextField({
    target,
    props: { name: 'guest.name', label: 'Guest' },
  })
  // @ts-expect-error A text field does not fit a number.
  new form.inputs.TextField({ target, props: { name: 'age', label: 'Age' } })
  // @ts-expect-error The form has no such field.
  new form.inputs.TextField({ target, props: { name: 'nmae', label: 'Name' } })
  // @ts-expect-error A component takes its own props.
  new form.inputs.TextField({ target, props: { name: 'name' } })
  // A form of any values still renders its components, by any name.
  type AnyAppForm = SvelteForm<typeof appForm.appFormOptions>
  expectTypeOf<AnyAppForm['inputs']>().toHaveProperty('TextField')
  // The form API keeps its own members.
  expectTypeOf(form.Field).not.toEqualTypeOf<typeof form.inputs.TextField>()
</script>

<form.FormGroup name="guest">
  {#snippet children(group)}
    {expectTypeOf(group.inputs).toHaveProperty('TextField')}
    <group.inputs.TextField name="name" label="Guest" />
  {/snippet}
</form.FormGroup>
