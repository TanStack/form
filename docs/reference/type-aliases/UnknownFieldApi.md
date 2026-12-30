---
id: UnknownFieldApi
title: UnknownFieldApi
---

```ts
type UnknownFieldApi<TFormData, TFormError, TSubmitMeta> = FieldApi<unknown, any, FormApi<TFormData, TFormError, TSubmitMeta>>;
```

Defined in: [FieldApi/FieldApi.public.ts:216](https://github.com/TanStack/form/blob/main/packages/form-core/src/FieldApi/FieldApi.public.ts#L216)

A field whose value type is unknown.

## Type Parameters

### TFormData

`TFormData` = `unknown`

Library-managed. Do not specify explicitly.

### TFormError

`TFormError` *extends* [`ScopedErrorTypes`](../interfaces/ScopedErrorTypes.md) = `any`

Library-managed. Do not specify explicitly.

### TSubmitMeta

`TSubmitMeta` = `undefined`

Library-managed. Do not specify explicitly.
