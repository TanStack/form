---
id: LitFormField
title: LitFormField
---

```ts
type LitFormField<TValue> = FieldApi<TValue, any, FormApi<any, any, any>>;
```

Defined in: [types.public.ts:91](https://github.com/TanStack/form/blob/main/packages/lit-form/src/types.public.ts#L91)

A type helper for fields passed to reusable Lit components.

The field can come from any form, as long as its value matches the specified
type. Omit the type argument to accept any field value.

## Type Parameters

### TValue

`TValue` = `any`

The field value type accepted by the component.

## Examples

```ts
// Accepts a field with any value type.
class SharedField extends LitElement {
  static properties = { field: { attribute: false } }
  declare field: LitFormField
}
```

```ts
// Accepts a boolean field.
class BooleanField extends LitElement {
  static properties = { field: { attribute: false } }
  declare field: LitFormField<boolean>
}
```
