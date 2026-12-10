---
id: ValidationTriggerOption
title: ValidationTriggerOption
---

```ts
type ValidationTriggerOption<TFormData, TValue, TTrigger, TScope, TSubmitMeta> = TTrigger extends ValidatorTrigger ? 
  | TTrigger
  | ValidationTriggerConfig<TFormData, TValue, TTrigger, TScope, TSubmitMeta> : never;
```

Defined in: [pipeline/validation/validation.public.ts:487](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/validation/validation.public.ts#L487)

A validation event, either unconditional or configured with a `when` condition.

## Type Parameters

### TFormData

`TFormData`

Library-managed. Do not specify explicitly.

### TValue

`TValue`

Library-managed. Do not specify explicitly.

### TTrigger

`TTrigger` *extends* [`ValidatorTrigger`](ValidatorTrigger.md) = [`ValidatorTrigger`](ValidatorTrigger.md)

Library-managed. Do not specify explicitly.

### TScope

`TScope` *extends* [`ValidatorScope`](ValidatorScope.md) = [`ValidatorScope`](ValidatorScope.md)

Library-managed. Do not specify explicitly.

### TSubmitMeta

`TSubmitMeta` = `undefined`
