---
id: FormGroupOnSubmitInvalidFn
title: FormGroupOnSubmitInvalidFn
---

```ts
type FormGroupOnSubmitInvalidFn<TFormData, TGroupValue, TGroupError, TFormError, TSubmitMeta> = (context) => Awaitable<void>;
```

Defined in: [FormGroupApi/FormGroupApi.public.ts:202](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormGroupApi/FormGroupApi.public.ts#L202)

Handles validation errors and exceptions from field validators,
group validators, or the group's `onSubmit` callback.

`group.handleSubmit()` waits for this callback to finish.

## Type Parameters

### TFormData

`TFormData`

Library-managed. Do not specify explicitly.

### TGroupValue

`TGroupValue`

Library-managed. Do not specify explicitly.

### TGroupError

`TGroupError` *extends* [`ScopedErrorTypes`](../interfaces/ScopedErrorTypes.md)

Library-managed. Do not specify explicitly.

### TFormError

`TFormError` *extends* [`ScopedErrorTypes`](../interfaces/ScopedErrorTypes.md)

Library-managed. Do not specify explicitly.

### TSubmitMeta

`TSubmitMeta` = `undefined`

Library-managed. Do not specify explicitly.

## Parameters

### context

[`FormGroupSubmitInvalidContext`](../interfaces/FormGroupSubmitInvalidContext.md)\<`TFormData`, `TGroupValue`, `TGroupError`, `TFormError`, `TSubmitMeta`\>

## Returns

[`Awaitable`](Awaitable.md)\<`void`\>

## Remarks

**Important:** Call `preventThrow()` to keep the original exception from
rejecting `group.handleSubmit()`. Exceptions from this callback still
reject the promise.
