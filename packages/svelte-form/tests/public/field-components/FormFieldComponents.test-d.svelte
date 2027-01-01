<script lang="ts">
  import { expectTypeOf } from 'vitest'
  import { appForm } from '../../adapter/app-form.svelte.js'
  import {
    NumberField,
    sharedOptions,
  } from '../../adapter/form-field-components.js'
  import NameFields, { nameGroup } from './NameFields.svelte'
  import type {
    FieldGroupFieldComponentsOf,
    TanStackForm,
  } from '../../../src/index.js'
  import type { ComponentProps } from 'svelte'
  import type { StandardSchemaV1 } from '@tanstack/form-core'

  const NameSection = nameGroup.bindComponent(NameFields, 'fields')
  type GroupFields = FieldGroupFieldComponentsOf<typeof nameGroup.fields>
  expectTypeOf<GroupFields['inputs']>().toHaveProperty('TextField')

  const withNumber = appForm.createAppForm(() => ({
    defaultValues: { name: '', age: 0 },
    fieldComponents: { numbers: { NumberField } },
  }))
  const withoutNumber = appForm.createAppForm(() => ({
    defaultValues: { name: '', age: 0 },
  }))
  type SharedForm = TanStackForm<typeof appForm.appFormOptions>
  expectTypeOf(withNumber).toExtend<SharedForm>()
  expectTypeOf(withoutNumber).toExtend<SharedForm>()
  expectTypeOf<SharedForm>().toHaveProperty('Summary')

  expectTypeOf(sharedOptions.fieldComponents.NumberField).toEqualTypeOf<
    typeof NumberField
  >()
  const baseOptions = appForm.appFormOptions({
    defaultValues: { age: 41 },
    onSubmitMeta: { draft: false },
    validators: [
      { run: ({ value, createOutput }) => createOutput(String(value.age)) },
    ],
  })
  const extended = appForm.appFormOptions({
    ...baseOptions,
    fieldComponents: { NumberField },
  })
  const shared = appForm.createAppForm(() => ({
    ...extended,
    onSubmit: ({ value, validatorOutputs, meta }) => {
      expectTypeOf(value).toEqualTypeOf<{ age: number }>()
      expectTypeOf(validatorOutputs).toEqualTypeOf<[string]>()
      expectTypeOf(meta).toEqualTypeOf<{ draft: boolean }>()
    },
  }))
  type NumberForm = TanStackForm<typeof extended>
  expectTypeOf(shared).toExtend<NumberForm>()

  expectTypeOf(baseOptions).not.toHaveProperty('fieldComponents')
  const base = appForm.createAppForm(() => baseOptions)
  expectTypeOf(base).not.toExtend<NumberForm>()

  const schema = {} as StandardSchemaV1<{ age: number }>
  const strictOptions = appForm.appFormOptions.strictSchema(schema, {
    defaultValues: { age: 0 },
    fieldComponents: { NumberField },
  })
  expectTypeOf(strictOptions.fieldComponents.NumberField).toEqualTypeOf<
    typeof NumberField
  >()
  const strict = appForm.createAppForm(() => strictOptions)

  const looseOptions = appForm.appFormOptions.looseSchema(schema, {
    defaultValues: { age: null },
    fieldComponents: { NumberField },
  })
  expectTypeOf(looseOptions.fieldComponents.NumberField).toEqualTypeOf<
    typeof NumberField
  >()
  const loose = appForm.createAppForm(() => looseOptions)
</script>

<withNumber.Field name="age">
  {#snippet children(field)}
    {expectTypeOf<
      ComponentProps<typeof field.numbers.NumberField>
    >().toEqualTypeOf<{ label: string }>()}
    {expectTypeOf(field.inputs).not.toHaveProperty('TextField')}
  {/snippet}
</withNumber.Field>
<withNumber.Field name="name">
  {#snippet children(field)}
    {expectTypeOf(field.inputs).toHaveProperty('TextField')}
    {expectTypeOf(field.numbers).not.toHaveProperty('NumberField')}
  {/snippet}
</withNumber.Field>
<withoutNumber.Field name="age">
  {#snippet children(field)}
    {expectTypeOf(field).not.toHaveProperty('numbers')}
  {/snippet}
</withoutNumber.Field>
<base.Field name="age">
  {#snippet children(field)}
    {expectTypeOf(field).not.toHaveProperty('NumberField')}
  {/snippet}
</base.Field>
<shared.Field name="age">
  {#snippet children(field)}
    {expectTypeOf(field).toHaveProperty('NumberField')}
  {/snippet}
</shared.Field>
<strict.Field name="age">
  {#snippet children(field)}
    {expectTypeOf(field.value).toEqualTypeOf<number>()}
    {expectTypeOf(field).toHaveProperty('NumberField')}
  {/snippet}
</strict.Field>
<loose.Field name="age">
  {#snippet children(field)}
    {expectTypeOf(field.value).toEqualTypeOf<number | null>()}
    {expectTypeOf(field).not.toHaveProperty('NumberField')}
  {/snippet}
</loose.Field>
<NameSection form={withNumber} compact={false} label="Guest" />
<NameSection form={withoutNumber} compact />
