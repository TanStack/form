---
id: FieldValidatorFn
title: FieldValidatorFn
---

```ts
type FieldValidatorFn<TFormData, TFieldValue, TSubmitMeta> = ValidatorFn<FieldValidatorContext<TFieldValue, TFormData, TSubmitMeta>, FieldValidateResult>;
```

Defined in: [pipeline/validation/validation.public.ts:779](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/validation/validation.public.ts#L779)

Validates a field's value and reports errors owned by that field.

Standard Schema issue arrays can be returned directly, including readonly
arrays. Issue paths do not route errors to other fields.

## Type Parameters

### TFormData

`TFormData`

Library-managed. Do not specify explicitly.

### TFieldValue

`TFieldValue`

Library-managed. Do not specify explicitly.

### TSubmitMeta

`TSubmitMeta` = `undefined`
