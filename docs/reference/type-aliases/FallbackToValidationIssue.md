---
id: FallbackToValidationIssue
title: FallbackToValidationIssue
---

```ts
type FallbackToValidationIssue<TError> = [TError] extends [never] ? ValidationIssue : TError;
```

Defined in: [validation/state.public.ts:309](https://github.com/TanStack/form/blob/main/packages/form-core/src/validation/state.public.ts#L309)

## Type Parameters

### TError

`TError`
