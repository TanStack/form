---
id: FormValidatorClientContext
title: FormValidatorClientContext
---

```ts
type FormValidatorClientContext<TFormData, TEvents, TSubmitMeta> = TEvents extends "submit" ? FormValidatorClientSubmitContext<TFormData, TSubmitMeta> : FormValidatorClientNonSubmitContext<TFormData, TEvents, TSubmitMeta>;
```

Defined in: [pipeline/validation/formValidators.public.ts:207](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/validation/formValidators.public.ts#L207)

Form values, result helpers, and form access passed to a validator for change,
blur, or submission events.

## Type Parameters

### TFormData

`TFormData`

Library-managed. Do not specify explicitly.

### TEvents

`TEvents` *extends* [`ClientSideEvents`](ClientSideEvents.md)

Library-managed. Do not specify explicitly.

### TSubmitMeta

`TSubmitMeta` = `undefined`
