---
id: AngularFormField
title: AngularFormField
---

```ts
type AngularFormField<TValue> = FieldApi<TValue, any, FormApi<any, any, any>>;
```

Defined in: [types.public.ts:85](https://github.com/TanStack/form/blob/main/packages/angular-form/src/types.public.ts#L85)

A type helper for fields passed to reusable Angular components.

The field can come from any form, as long as its value matches the specified
type. Omit the type argument to accept any field value.

## Type Parameters

### TValue

`TValue` = `any`

The field value type accepted by the component.

## Examples

```ts
// Accepts a field with any value type.
@Component({ selector: 'app-shared-field', template: '' })
export class SharedField {
  field = input.required<AngularFormField>()
}
```

```ts
// Accepts a boolean field.
@Component({ selector: 'app-boolean-field', template: '' })
export class BooleanField {
  field = input.required<AngularFormField<boolean>>()
}
```
