---
id: ReadonlyFormField
title: ReadonlyFormField
---

```ts
type ReadonlyFormField<TRead> = BaseFieldApi<TRead, any, BaseFormApi>;
```

Defined in: [FieldApi/FieldApi.public.ts:525](https://github.com/TanStack/form/blob/main/packages/form-core/src/FieldApi/FieldApi.public.ts#L525)

A type helper for reading a field's value.

- `ReadonlyFormField` accepts any field.
- `ReadonlyFormField<T>` accepts any field whose value matches the specified type.

The component cannot set a new field value. It can still change the
field's state by calling `field.handleBlur()` or `field.reset()`.

## Type Parameters

### TRead

`TRead` = `unknown`

The type of `field.value`. Defaults to `unknown`.
