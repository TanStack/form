---
id: PreactFormField
title: PreactFormField
---

```ts
type PreactFormField<TValue> = FieldApi<TValue, any, FormApi<any, any, any>>;
```

Defined in: [packages/preact-form/src/types.public.ts:89](https://github.com/TanStack/form/blob/main/packages/preact-form/src/types.public.ts#L89)

A type helper for fields passed to reusable Preact components.

The field can come from any form, as long as its value matches the specified
type. Omit the type argument to accept any field value.

## Type Parameters

### TValue

`TValue` = `any`

The field value type accepted by the component.

## Example

```tsx
// Accepts a field with any value type.
function SharedField({ field }: { field: PreactFormField }) {
  // ...
  return null
}

// Accepts a boolean field.
function BooleanField({ field }: { field: PreactFormField<boolean> }) {
  // ...
  return null
}
```
