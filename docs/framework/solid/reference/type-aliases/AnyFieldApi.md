---
id: AnyFieldApi
title: AnyFieldApi
---

```ts
type AnyFieldApi = FieldApi<any, any, FormApi<any, any, any>>;
```

Defined in: [packages/solid-form/src/types.public.ts:74](https://github.com/TanStack/form/blob/main/packages/solid-form/src/types.public.ts#L74)

A core field API for any field name, value, and error types.

## Deprecated

Use `Accessor<ReadonlyFormField>` for readers or `Accessor<FormField<T>>` for editors.
