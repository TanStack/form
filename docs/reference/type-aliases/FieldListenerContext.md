---
id: FieldListenerContext
title: FieldListenerContext
---

```ts
type FieldListenerContext<TFieldValue, TFieldError, TFormData, TFormError, TSubmitMeta> = FieldListenerEventContext<TFieldValue, TFieldError, TFormData, TFormError, TSubmitMeta, FieldListenerTriggers>;
```

Defined in: [pipeline/listeners/listeners.public.ts:303](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/listeners/listeners.public.ts#L303)

Context passed to a field listener.

## Type Parameters

### TFieldValue

`TFieldValue`

Library-managed. Do not specify explicitly.

### TFieldError

`TFieldError`

Library-managed. Do not specify explicitly.

### TFormData

`TFormData`

Library-managed. Do not specify explicitly.

### TFormError

`TFormError` *extends* [`ScopedErrorTypes`](../interfaces/ScopedErrorTypes.md)

Library-managed. Do not specify explicitly.

### TSubmitMeta

`TSubmitMeta` = `undefined`
