---
id: ValidationResult
title: ValidationResult
---

```ts
type ValidationResult = 
  | ValidValidationResult
  | ValidationErrorInput;
```

Defined in: [validation/results/results.public.ts:154](https://github.com/TanStack/form/blob/main/packages/form-core/src/validation/results/results.public.ts#L154)

One or more validation errors, or `null`, `undefined`, or `false` for success.
