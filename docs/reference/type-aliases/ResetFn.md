---
id: ResetFn
title: ResetFn
---

```ts
type ResetFn<TFormData> = (values?, opts?) => void;
```

Defined in: [FormApi/FormApi.public.ts:281](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/FormApi.public.ts#L281)

Resets form values, field metadata, validation errors, and submission state.

- Omitting `values` restores the current `defaultValues`.
- Supplying `values` also replaces `defaultValues` unless
  `opts.keepDefaultValues` is `true`.
- Reset cancels pending validation, even with `keepSubmission`.

## Type Parameters

### TFormData

`TFormData`

Library-managed. Do not specify explicitly.

## Parameters

### values?

`TFormData`

Replacement values for the entire form.

### opts?

[`FormResetOptions`](../interfaces/FormResetOptions.md)

## Returns

`void`

## Remarks

**Important:** Reset aborts a running callback's signal unless you pass
`keepSubmission: true`. Either way, reset returns immediately and the
submission promise still settles with the callback's result or exception.
