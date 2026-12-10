---
id: SolidFormField
title: SolidFormField
---

```ts
type SolidFormField<TValue> = Accessor<FieldApi<TValue, any, FormApi<any, any, any>>>;
```

Defined in: [packages/solid-form/src/types.public.ts:90](https://github.com/TanStack/form/blob/main/packages/solid-form/src/types.public.ts#L90)

A type helper for field accessors passed to reusable Solid components.

The field can come from any form, as long as its value matches the specified
type. Omit the type argument to accept any field value.

## Type Parameters

### TValue

`TValue` = `any`

The field value type accepted by the component.

## Example

```tsx
// Accepts a field with any value type.
function SharedField(props: { field: SolidFormField }) {
  // ...
  return null
}

// Accepts a boolean field.
function BooleanField(props: { field: SolidFormField<boolean> }) {
  // ...
  return null
}
```
