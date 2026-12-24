---
id: FormFieldComponentsOption
title: FormFieldComponentsOption
---

Defined in: [packages/svelte-form/src/AppForm/appFormOptions.public.ts:25](https://github.com/TanStack/form/blob/main/packages/svelte-form/src/AppForm/appFormOptions.public.ts#L25)

Adds field components to the ones registered with `createFormHook`
for forms that use these options.

## Extended by

- [`AppFormOptions`](AppFormOptions.md)
- [`LooseSchemaAppFormOptions`](LooseSchemaAppFormOptions.md)

## Type Parameters

### TFieldComponents

`TFieldComponents` *extends* 
  \| [`SvelteComponentTree`](../type-aliases/SvelteComponentTree.md)
  \| `undefined`

Library-managed. Do not specify explicitly.

## Properties

### fieldComponents?

```ts
optional fieldComponents?: TFieldComponents;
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
