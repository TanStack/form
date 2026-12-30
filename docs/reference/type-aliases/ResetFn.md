---
id: ResetFn
title: ResetFn
---

```ts
type ResetFn<TFormData> = (values?, opts?) => void;
```

Defined in: [FormApi/FormApi.public.ts:297](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/FormApi.public.ts#L297)

Restores the form's defaults or replaces its values. Clears errors and
field metadata, marks the form pristine, and cancels pending validation.

Replacement values become the new defaults unless you set
`keepDefaultValues: true`. By default, reset also clears the submission
outcome and attempt count.

## Type Parameters

### TFormData

`TFormData`

Library-managed. Do not specify explicitly.

## Parameters

### values?

`TFormData`

### opts?

[`FormResetOptions`](../interfaces/FormResetOptions.md)

## Returns

`void`

## Remarks

**Important:** Reset aborts a running submission callback's signal unless
you set `keepSubmission: true`. Reset returns immediately, but
`handleSubmit()` still waits for the callback.
