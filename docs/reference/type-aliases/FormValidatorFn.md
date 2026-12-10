---
id: FormValidatorFn
title: FormValidatorFn
---

```ts
type FormValidatorFn<TFormData, TEvents, TSubmitMeta> = (context) => Awaitable<FormValidationResult<TFormData>>;
```

Defined in: [pipeline/validation/formValidators.public.ts:238](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/validation/formValidators.public.ts#L238)

Validates the complete form values with a context selected from its configured events.

## Type Parameters

### TFormData

`TFormData`

Library-managed. Do not specify explicitly.

### TEvents

`TEvents` *extends* [`ValidatorEvents`](ValidatorEvents.md)

Library-managed. Do not specify explicitly.

### TSubmitMeta

`TSubmitMeta` = `undefined`

## Parameters

### context

`GetValidatorContext`\<`TFormData`, `TEvents`, `TSubmitMeta`\>

## Returns

[`Awaitable`](Awaitable.md)\<[`FormValidationResult`](FormValidationResult.md)\<`TFormData`\>\>

Form or field errors, a successful result from `createOutput`, or
`null`, `undefined`, or `false` for success without output data. The result
can also be returned in a promise.
