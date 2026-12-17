<script lang="ts">
  import { expectTypeOf } from 'vitest'
  import { appForm } from '../../adapter/app-form.svelte.js'
  import { ChoiceField } from '../../adapter/choice-field.js'
  import ChoiceFieldComponent from '../../adapter/ChoiceField.svelte'
  import { NumberField } from '../../adapter/form-field-components.js'
  import { mount } from 'svelte'
  import type { Component, ComponentProps } from 'svelte'
  import { getFormHookHelpers } from '../../../src/index.js'
  import type { SvelteForm, SvelteFormField } from '../../../src/index.js'
  import type { guestFieldGroup } from '../../adapter/form-bound-fields.js'

  type Build = 'railpack' | 'dockerfile'
  const builds = [
    { value: 'railpack', label: 'Railpack', os: 'linux' },
    { value: 'dockerfile', label: 'Dockerfile', os: 'any' },
  ] as const

  // Options may also be plain strings.
  const MixedChoiceField = getFormHookHelpers().fieldComponent.loose()({
    component: ChoiceFieldComponent as Component<{
      field: SvelteFormField<string>
      options?: ReadonlyArray<string | { value: string; label: string }>
      groups?: ReadonlyArray<{
        heading: string
        options: ReadonlyArray<string | { value: string; label: string }>
      }>
    }>,
    replaceProperty: 'field',
  })

  const form = appForm.useAppForm(() => ({
    defaultValues: {
      name: '',
      age: 0,
      build: 'railpack' as Build,
      guest: { name: '' },
      guests: [{ name: '' }],
    },
    fieldComponents: { NumberField, ChoiceField, MixedChoiceField },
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
  new form.ChoiceField({ target, props: { name: 'build', options: builds } })
  // Options may carry more than the component needs.
  new form.ChoiceField({
    target,
    props: { name: 'build', options: [{ value: 'railpack', label: 'R', os: 'x' }] },
  })
  const nixpacks = [{ value: 'nixpacks', label: 'Nixpacks' }] as const
  // @ts-expect-error An option holds a value of the field.
  new form.ChoiceField({ target, props: { name: 'build', options: nixpacks } })
  new form.MixedChoiceField({
    target,
    props: { name: 'build', options: ['other', builds[0]] },
  })
  new form.MixedChoiceField({
    target,
    // @ts-expect-error An option holds a value of the field.
    props: { name: 'build', options: ['other', ...nixpacks] },
  })
  new form.MixedChoiceField({
    target,
    props: {
      name: 'build',
      // @ts-expect-error An option in a section holds a value of the field.
      groups: [{ heading: 'Other', options: ['other', ...nixpacks] }],
    },
  })
  // Sections of options are checked too.
  new form.ChoiceField({
    target,
    props: { name: 'build', groups: [{ heading: 'Docker', options: builds }] },
  })
  new form.ChoiceField({
    target,
    props: {
      name: 'build',
      // @ts-expect-error An option in a section holds a value of the field.
      groups: [{ heading: 'Other', options: nixpacks }],
    },
  })
  // @ts-expect-error A choice of strings does not fit a number.
  new form.ChoiceField({ target, props: { name: 'age', options: [] } })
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

<form.ChoiceField name="build" options={builds}>
  {#snippet label(option)}
    {expectTypeOf(option.os).toEqualTypeOf<'linux' | 'any'>()}
  {/snippet}
</form.ChoiceField>
<form.ChoiceField name="build" groups={[{ heading: 'All', options: builds }]}>
  {#snippet label(option)}
    {expectTypeOf(option.os).toEqualTypeOf<'linux' | 'any'>()}
  {/snippet}
</form.ChoiceField>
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
