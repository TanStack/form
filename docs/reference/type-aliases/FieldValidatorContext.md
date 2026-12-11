---
id: FieldValidatorContext
title: FieldValidatorContext
---

```ts
type FieldValidatorContext<TFieldValue, TFormData, TSubmitMeta> = FieldValidatorEventContext<TFieldValue, TFormData, TSubmitMeta, ClientValidationTrigger | "mount">;
```

Defined in: [pipeline/validation/validation.public.ts:786](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/validation/validation.public.ts#L786)

Values and helpers passed to a field validation function.

## Type Parameters

### TFieldValue

`TFieldValue`

Library-managed. Do not specify explicitly.

### TFormData

`TFormData`

Library-managed. Do not specify explicitly.

### TSubmitMeta

`TSubmitMeta` = `undefined`
