---
id: SubmitResetFn
title: SubmitResetFn
---

```ts
type SubmitResetFn<TValue> = (values?, options?) => void;
```

Defined in: [FormApi/FormApi.public.ts:237](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/FormApi.public.ts#L237)

Resets the submitting form or group and lets the submission record
its outcome by default.

Call `reset()` to restore the current defaults. Values you pass become
the new defaults unless you set `keepDefaultValues: true`. The attempt
count returns to zero unless you set `keepSubmissionAttempts: true`.

On the client, you can still use this helper after submission finishes.
It stops working when another attempt starts, the form or group unmounts,
or a reset discards the submission. On the server, the reset takes effect
when the form applies the result.

## Type Parameters

### TValue

`TValue`

Library-managed. Do not specify explicitly.

## Parameters

### values?

`TValue`

### options?

[`SubmitResetOptions`](../interfaces/SubmitResetOptions.md)

## Returns

`void`

## Remarks

**Important:** Setting `discardSubmission: true` clears the outcome and
disables further calls to this helper. On the client, it also aborts
the running callback's signal.
