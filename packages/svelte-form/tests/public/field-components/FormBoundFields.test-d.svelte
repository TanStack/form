<script lang="ts">
  import { expectTypeOf } from 'vitest'
  import { appForm } from '../../adapter/app-form.svelte.js'
  import { NumberField } from '../../adapter/form-field-components.js'
  import { mount } from 'svelte'
  import type { ComponentProps } from 'svelte'
  import type { SvelteForm } from '../../../src/index.js'
  import type { guestFieldGroup } from '../../adapter/form-bound-fields.js'

  const form = appForm.useAppForm(() => ({
    defaultValues: {
      name: '',
      age: 0,
      guest: { name: '' },
      guests: [{ name: '' }],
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
  expectTypeOf<
    ComponentProps<typeof form.inputs.TextField>['label']
  >().toEqualTypeOf<string>()
  mount(form.inputs.TextField, {
    target,
    props: { name: 'guest.name', label: 'Guest' },
  })
  // @ts-expect-error A text field does not fit a number.
  mount(form.inputs.TextField, { target, props: { name: 'age', label: 'Age' } })
  // A form of any values still renders its components, by any name.
  type AnyAppForm = SvelteForm<typeof appForm.appFormOptions>
  expectTypeOf<AnyAppForm['inputs']>().toHaveProperty('TextField')
  // A form of the hook fits the type of any form of the hook.
  expectTypeOf(form).toMatchTypeOf<AnyAppForm>()
  const index = 0 as number
  const listed = `guests[${index}].name` as const
  new form.inputs.TextField({ target, props: { name: listed, label: 'Listed' } })
  // @ts-expect-error The name of an item picks its value too.
  new form.NumberField({ target, props: { name: listed, label: 'Listed' } })
  expectTypeOf<
    (typeof guestFieldGroup)['fields']['inputs']
  >().toHaveProperty('TextField')
  // The form API keeps its own members.
  expectTypeOf(form.Field).not.toEqualTypeOf<typeof form.inputs.TextField>()
</script>

<form.FormGroup name="guest">
  {#snippet children(group)}
    {expectTypeOf(group.inputs).toHaveProperty('TextField')}
    <group.inputs.TextField name="name" label="Guest" />
  {/snippet}
</form.FormGroup>
<form.Field name="name">
  {#snippet children(field)}
    {expectTypeOf(field).not.toHaveProperty('inputs')}
  {/snippet}
</form.Field>
