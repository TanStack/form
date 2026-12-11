---
id: FormValidatorContext
title: FormValidatorContext
---

```ts
type FormValidatorContext<TFormData, TSubmitMeta> = FormValidatorEventContext<TFormData, TSubmitMeta, 
  | ValidationTrigger
  | ServerValidationTrigger
| "mount">;
```

Defined in: [pipeline/validation/validation.public.ts:589](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/validation/validation.public.ts#L589)

Values and helpers passed to a form validation function.

## Type Parameters

### TFormData

`TFormData`

Library-managed. Do not specify explicitly.

### TSubmitMeta

`TSubmitMeta` = `undefined`
