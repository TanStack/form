---
id: ValidationPredicateFn
title: ValidationPredicateFn
---

```ts
type ValidationPredicateFn<TFormData, TValue, TScope, TSubmitMeta> = (context) => boolean;
```

Defined in: [pipeline/validation/validation.public.ts:421](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/validation/validation.public.ts#L421)

Returns `true` to enable validation for the current event or submission attempt.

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

## Parameters

### context

[`ValidationPredicateContext`](ValidationPredicateContext.md)\<`TFormData`, `TValue`, `TScope`, `TSubmitMeta`\>

## Returns

`boolean`
