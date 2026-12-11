---
id: ToFieldError
title: ToFieldError
---

```ts
type ToFieldError<TFieldValidators, TInheritedFieldError> = FallbackToValidationIssue<
  | ExtractValidatorSelfError<TFieldValidators, FieldValidators<any, any, any, any>>
| TInheritedFieldError>;
```

Defined in: [validation/state.public.ts:321](https://github.com/TanStack/form/blob/main/packages/form-core/src/validation/state.public.ts#L321)

Combines a field's own issue types with errors routed from its group and form.

Falls back to `ValidationIssue` when no specific error type is inferred.

## Type Parameters

### TFieldValidators

`TFieldValidators` *extends* [`FieldValidators`](FieldValidators.md)\<`any`, `any`, `any`, `any`\>

Library-managed. Do not specify explicitly.

### TInheritedFieldError

`TInheritedFieldError`

Library-managed. Do not specify explicitly.
