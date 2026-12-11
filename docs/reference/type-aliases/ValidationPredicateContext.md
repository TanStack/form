---
id: ValidationPredicateContext
title: ValidationPredicateContext
---

```ts
type ValidationPredicateContext<TFormData, TValue, TScope, TSubmitMeta> = TScope extends "form" ? FormValidationPredicateContext<TFormData, TSubmitMeta> : TScope extends "group" ? FormGroupValidationPredicateContext<TValue, TSubmitMeta> : TScope extends "field" ? FieldValidationPredicateContext<TFormData, TValue, TSubmitMeta> : never;
```

Defined in: [pipeline/validation/validation.public.ts:408](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/validation/validation.public.ts#L408)

Context for validator conditions and delay callbacks, narrowed by `scope`.

## Type Parameters

### TFormData

`TFormData`

Library-managed. Do not specify explicitly.

### TValue

`TValue`

Library-managed. Do not specify explicitly.

### TScope

`TScope` *extends* [`ValidatorScope`](ValidatorScope.md) = [`ValidatorScope`](ValidatorScope.md)

Library-managed. Do not specify explicitly.

### TSubmitMeta

`TSubmitMeta` = `undefined`
