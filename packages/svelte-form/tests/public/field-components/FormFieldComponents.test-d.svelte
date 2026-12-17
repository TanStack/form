<script lang="ts">
  import { expectTypeOf } from 'vitest'
  import { appForm } from '../../adapter/app-form.svelte.js'
  import TextField from '../../adapter/TextField.svelte'
  import { createFormHook, getFormHookHelpers } from '../../../src/index.js'
  import type { SvelteForm, SvelteFormField } from '../../../src/index.js'
  import type { Component } from 'svelte'
  import type { StandardSchemaV1 } from '@tanstack/form-core'
  import {
    NumberField,
    sharedOptions,
  } from '../../adapter/form-field-components.js'

  const withNumber = appForm.useAppForm(() => ({
    defaultValues: { name: '', age: 0 },
    fieldComponents: { NumberField },
  }))
  const withoutNumber = appForm.useAppForm(() => ({
    defaultValues: { name: '', age: 0 },
  }))
  // A form of the hook keeps its registered form components.
  expectTypeOf<SvelteForm<typeof appForm.appFormOptions>>().toHaveProperty(
    'Summary',
  )
  const shared = appForm.useAppForm(() => ({
    ...sharedOptions,
    onSubmit: () => {},
  }))
  appForm.useAppForm(() => ({
    defaultValues: { name: '' },
    // @ts-expect-error A component can't replace a namespace of the hook.
    fieldComponents: { inputs: NumberField },
  }))
  appForm.useAppForm(() => ({
    defaultValues: { name: '' },
    // @ts-expect-error `reset` is a member of the form.
    fieldComponents: { reset: NumberField },
  }))

  // A replacement must take every field value the component of the hook takes.
  const { fieldComponent } = getFormHookHelpers()
  const LooseText = fieldComponent.loose()({
    component: TextField,
    replaceProperty: 'field',
  })
  const ChoiceText = fieldComponent.loose()({
    component: TextField as Component<{
      field: SvelteFormField<'a' | 'b'>
      label: string
    }>,
    replaceProperty: 'field',
  })
  appForm.useAppForm(() => ({
    defaultValues: { name: '' },
    fieldComponents: { inputs: { TextField: LooseText } },
  }))
  const looseForm = createFormHook({ fieldComponents: { LooseText } })
  looseForm.useAppForm(() => ({
    defaultValues: { name: '' },
    // @ts-expect-error The hook's component also takes other strings.
    fieldComponents: { LooseText: ChoiceText },
  }))

  // The schema helpers keep the field components of a form.
  const schema = {} as StandardSchemaV1<{ age: number }>
  const strict = appForm.useAppForm(() =>
    appForm.appFormOptions.strictSchema(schema, {
      defaultValues: { age: 0 },
      fieldComponents: { NumberField },
    }),
  )

  expectTypeOf(withNumber.inputs).toHaveProperty('TextField')
  expectTypeOf(withNumber).toHaveProperty('NumberField')
  expectTypeOf(withoutNumber).not.toHaveProperty('NumberField')
  expectTypeOf(shared).toHaveProperty('NumberField')
  expectTypeOf(strict).toHaveProperty('NumberField')
</script>
