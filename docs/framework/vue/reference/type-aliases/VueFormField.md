---
id: VueFormField
title: VueFormField
---

```ts
type VueFormField<TValue> = FieldApi<TValue, any, FormApi<any, any, any>>;
```

Defined in: [packages/vue-form/src/types.public.ts:91](https://github.com/TanStack/form/blob/main/packages/vue-form/src/types.public.ts#L91)

A type helper for fields passed to reusable Vue components.

The field can come from any form, as long as its value matches the specified
type. Omit the type argument to accept any field value.

## Type Parameters

### TValue

`TValue` = `any`

The field value type accepted by the component.

## Examples

```vue
<script setup lang="ts">
// Accepts a field with any value type.
defineProps<{ field: VueFormField }>()
</script>
```

```vue
<script setup lang="ts">
// Accepts a boolean field.
defineProps<{ field: VueFormField<boolean> }>()
</script>
```
