---
id: LooseSchemaAppFormOptions
title: LooseSchemaAppFormOptions
---

Defined in: [packages/svelte-form/src/AppForm/appFormOptions.public.ts:109](https://github.com/TanStack/form/blob/main/packages/svelte-form/src/AppForm/appFormOptions.public.ts#L109)

Options for `appFormOptions.looseSchema`. Defaults can omit properties
or use `null` or `undefined` even when the schema requires a value.

## Extends

- `LooseSchemaFormOptions`\<`TSchemaInput`, `TFormData`, `TValidatorConfig`, `TValidators`, `TSubmitReturn`, `TSubmitMeta`\>.[`FormFieldComponentsOption`](FormFieldComponentsOption.md)\<`TLocalFields`\>

## Type Parameters

### TSchemaInput

`TSchemaInput`

Library-managed. Do not specify explicitly.

### TFormData

`TFormData` *extends* `Editable`\<`TSchemaInput`\>

Library-managed. Do not specify explicitly.

### TValidatorConfig

`TValidatorConfig` *extends* `unknown`[]

Library-managed. Do not specify explicitly.

### TValidators

`TValidators`

Library-managed. Do not specify explicitly.

### TSubmitReturn

`TSubmitReturn`

Library-managed. Do not specify explicitly.

### TSubmitMeta

`TSubmitMeta`

Library-managed. Do not specify explicitly.

### TLocalFields

`TLocalFields` *extends* 
  \| [`SvelteComponentTree`](../type-aliases/SvelteComponentTree.md)
  \| `undefined`

Library-managed. Do not specify explicitly.

## Properties

### fieldComponents?

```ts
optional fieldComponents?: TLocalFields;
```

Defined in: [packages/svelte-form/src/AppForm/appFormOptions.public.ts:52](https://github.com/TanStack/form/blob/main/packages/svelte-form/src/AppForm/appFormOptions.public.ts#L52)

Additional field components for forms created with these options.
Use distinct top-level names for components and groups here and in
`createFormHook`.
Registrations stay fixed for the lifetime of the form.

#### Example

```svelte
<script lang="ts">
  // Register a date picker just for this form.
  const form = createAppForm(() => ({
    defaultValues: { startDate: '' },
    fieldComponents: { DatePicker },
  }))
</script>

<!-- Render the picker on the start date field. -->
<form.Field name="startDate">
  {#snippet children(field)}
    <field.DatePicker />
  {/snippet}
</form.Field>
```

#### Inherited from

[`FormFieldComponentsOption`](FormFieldComponentsOption.md).[`fieldComponents`](FormFieldComponentsOption.md#fieldcomponents)
