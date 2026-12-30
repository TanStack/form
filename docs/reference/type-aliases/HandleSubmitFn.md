---
id: HandleSubmitFn
title: HandleSubmitFn
---

```ts
type HandleSubmitFn<TFormData, TSubmitMeta> = (meta?) => Promise<FormattedValidationError<TFormData>[]>;
```

Defined in: [FormApi/FormApi.public.ts:274](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/FormApi.public.ts#L274)

Validates the captured form values and calls `onSubmit` if validation passes.

Field validators run before form validators. The form waits for `onSubmit`
and, on failure, `onSubmitInvalid`.

Exceptions from validation or `onSubmit`
reject the promise unless `onSubmitInvalid` calls `preventThrow()`.

## Type Parameters

### TFormData

`TFormData`

Library-managed. Do not specify explicitly.

### TSubmitMeta

`TSubmitMeta` = `undefined`

Library-managed. Do not specify explicitly.

## Parameters

### meta?

`TSubmitMeta`

Metadata for this attempt. Omitting it or passing `undefined`
uses the form's current `onSubmitMeta`.

## Returns

`Promise`\<[`FormattedValidationError`](FormattedValidationError.md)\<`TFormData`\>[]\>

A flat array of issues and error maps from validation and `onSubmit`.

## Remarks

**Important:** An empty array does not guarantee success. A new attempt,
unmount, or reset during validation cancels the attempt and resolves its
promise with `[]`. Once callbacks start, the promise waits for them even
if the attempt is canceled.
