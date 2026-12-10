---
id: FormGroupSubmitFn
title: FormGroupSubmitFn
---

```ts
type FormGroupSubmitFn<TFormData, TGroupValue, TGroupValidators, TFormError, TSubmitReturn, TSubmitMeta> = (context) => TSubmitReturn;
```

Defined in: [FormGroupApi/FormGroupApi.public.ts:135](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormGroupApi/FormGroupApi.public.ts#L135)

## Type Parameters

### TFormData

`TFormData`

### TGroupValue

`TGroupValue`

### TGroupValidators

`TGroupValidators` *extends* [`FormGroupValidators`](FormGroupValidators.md)\<`TGroupValue`, `NoInfer`\<`TSubmitMeta`\>\>

### TFormError

`TFormError` *extends* [`ScopedErrorTypes`](../interfaces/ScopedErrorTypes.md)

### TSubmitReturn

`TSubmitReturn`

### TSubmitMeta

`TSubmitMeta` = `undefined`

## Parameters

### context

[`FormGroupSubmitContext`](../interfaces/FormGroupSubmitContext.md)\<`TFormData`, `TGroupValue`, [`ToFormGroupOutputs`](ToFormGroupOutputs.md)\<`NoInfer`\<`TGroupValidators`\>\>, [`ToFormGroupErrorTypes`](ToFormGroupErrorTypes.md)\<`NoInfer`\<`TGroupValidators`\>, `never`\>, `TFormError`, `TSubmitMeta`\>

## Returns

`TSubmitReturn`
