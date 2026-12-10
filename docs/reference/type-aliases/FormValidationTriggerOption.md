---
id: FormValidationTriggerOption
title: FormValidationTriggerOption
---

```ts
type FormValidationTriggerOption<TFormData, TValue, TScope, TSubmitMeta> = 
  | ClientValidationTriggerOption<TFormData, TValue, TScope, TSubmitMeta>
  | ServerValidationTrigger;
```

Defined in: [pipeline/validation/validation.public.ts:528](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/validation/validation.public.ts#L528)

A client event with an optional condition, or the `'server'` event for a form validator.

Server validation selects validators with a `'server'` trigger independently
of `skipOnSubmit`.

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
