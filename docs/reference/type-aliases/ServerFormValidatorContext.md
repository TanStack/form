---
id: ServerFormValidatorContext
title: ServerFormValidatorContext
---

```ts
type ServerFormValidatorContext<TFormData, TSubmitMeta> = FormValidatorEventContext<TFormData, TSubmitMeta, 
  | ValidationTrigger
| ServerValidationTrigger>;
```

Defined in: [pipeline/validation/validation.public.ts:595](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/validation/validation.public.ts#L595)

Values and helpers passed to a server form validation function.

## Type Parameters

### TFormData

`TFormData`

Library-managed. Do not specify explicitly.

### TSubmitMeta

`TSubmitMeta` = `undefined`
