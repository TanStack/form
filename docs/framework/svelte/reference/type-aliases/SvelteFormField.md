---
id: SvelteFormField
title: SvelteFormField
---

```ts
type SvelteFormField<TValue> = FieldApi<TValue, any, FormApi<any, any, any>>;
```

Defined in: [packages/svelte-form/src/types.public.ts:107](https://github.com/TanStack/form/blob/main/packages/svelte-form/src/types.public.ts#L107)

A type helper for fields passed to reusable Svelte components.

The field can come from any form, as long as its value matches the specified
type. Omit the type argument to accept any field value.

## Type Parameters

### TValue

`TValue` = `any`

The field value type accepted by the component.

## Examples

```svelte
<script lang="ts">
  // Accepts a field with any value type.
  const { field }: { field: SvelteFormField } = $props()
</script>
```

```svelte
<script lang="ts">
  // Accepts a boolean field.
  const { field }: { field: SvelteFormField<boolean> } = $props()
</script>
```
