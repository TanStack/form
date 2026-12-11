---
id: FormOptionsOnSubmitFn
title: FormOptionsOnSubmitFn
---

```ts
type FormOptionsOnSubmitFn<TFormData, TValidatorOutputs, TSubmitReturn, TSubmitMeta> = (context) => TSubmitReturn;
```

Defined in: [FormApi/formSubmit.public.ts:237](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/formSubmit.public.ts#L237)

Handles a form submission after submission validation succeeds.

Return a result from `createValidationError` or `createErrorMap`, or a schema
parsing result's `errors`, to report validation errors from the submission handler.

A returned promise is awaited before submission finishes.

## Type Parameters

### TFormData

`TFormData`

Library-managed. Do not specify explicitly.

### TValidatorOutputs

`TValidatorOutputs` *extends* readonly `unknown`[]

Library-managed. Do not specify explicitly.

### TSubmitReturn

`TSubmitReturn`

### TSubmitMeta

`TSubmitMeta` = `undefined`

## Parameters

### context

`NoInfer`\<[`FormSubmitContext`](../interfaces/FormSubmitContext.md)\<`TFormData`, `TValidatorOutputs`, `TSubmitMeta`\>\>

## Returns

`TSubmitReturn`
