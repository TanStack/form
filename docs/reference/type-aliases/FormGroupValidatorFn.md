---
id: FormGroupValidatorFn
title: FormGroupValidatorFn
---

```ts
type FormGroupValidatorFn<TGroupValue, TSubmitMeta> = ValidatorFn<FormGroupValidatorContext<TGroupValue, TSubmitMeta>, FormGroupValidateResult<TGroupValue>>;
```

Defined in: [pipeline/validation/validation.public.ts:674](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/validation/validation.public.ts#L674)

Validates a group's value and can return group errors, field errors, or output data.

## Type Parameters

### TGroupValue

`TGroupValue`

Library-managed. Do not specify explicitly.

### TSubmitMeta

`TSubmitMeta` = `undefined`
