---
id: FormGroupSubmitFn
title: FormGroupSubmitFn
---

```ts
type FormGroupSubmitFn<TFormData, TGroupValue, TGroupValidators, TFormError, TSubmitReturn, TSubmitMeta> = (context) => TSubmitReturn;
```

Defined in: [FormGroupApi/FormGroupApi.public.ts:164](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormGroupApi/FormGroupApi.public.ts#L164)

Handles a group submission after field and group validation pass.

The group waits for the callback to finish. Return errors through
`createValidationError` or `createErrorMap` to report a validation failure.
Field paths are relative to the group.

## Type Parameters

### TFormData

`TFormData`

Library-managed. Do not specify explicitly.

### TGroupValue

`TGroupValue`

Library-managed. Do not specify explicitly.

### TGroupValidators

`TGroupValidators` *extends* [`FormGroupValidators`](FormGroupValidators.md)\<`TGroupValue`, `NoInfer`\<`TSubmitMeta`\>\>

Library-managed. Do not specify explicitly.

### TFormError

`TFormError` *extends* [`ScopedErrorTypes`](../interfaces/ScopedErrorTypes.md)

Library-managed. Do not specify explicitly.

### TSubmitReturn

`TSubmitReturn`

Library-managed. Do not specify explicitly.

### TSubmitMeta

`TSubmitMeta` = `undefined`

Library-managed. Do not specify explicitly.

## Parameters

### context

[`FormGroupSubmitContext`](../interfaces/FormGroupSubmitContext.md)\<`TFormData`, `TGroupValue`, [`ToFormGroupOutputs`](ToFormGroupOutputs.md)\<`NoInfer`\<`TGroupValidators`\>\>, [`ToFormGroupErrorTypes`](ToFormGroupErrorTypes.md)\<`NoInfer`\<`TGroupValidators`\>, `never`\>, `TFormError`, `TSubmitMeta`\>

## Returns

`TSubmitReturn`
