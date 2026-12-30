---
id: SubmitResetOptions
title: SubmitResetOptions
---

Defined in: [FormApi/FormApi.public.ts:188](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/FormApi.public.ts#L188)

Options for the `reset` helper passed to submission callbacks.

By default, the helper lets the submission record its outcome and
resets the attempt count to zero.

## Properties

### discardSubmission?

```ts
optional discardSubmission?: boolean;
```

Defined in: [FormApi/FormApi.public.ts:207](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/FormApi.public.ts#L207)

Whether to clear the submission outcome and prevent this attempt
from recording a new one.

#### Remarks

**Important:** Setting this to `true` disables further calls to this
attempt's `reset` helper. On the client, it also aborts the signal
of the running submission callback.

#### Default

```ts
false
```

***

### keepDefaultValues?

```ts
optional keepDefaultValues?: boolean;
```

Defined in: [FormApi/FormApi.public.ts:195](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/FormApi.public.ts#L195)

Whether to keep the existing defaults when you supply new values.
If `true`, the next `reset()` restores those defaults.

#### Default

```ts
false
```

***

### keepSubmissionAttempts?

```ts
optional keepSubmissionAttempts?: boolean;
```

Defined in: [FormApi/FormApi.public.ts:214](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/FormApi.public.ts#L214)

Whether to keep the submission attempt count, even if you discard
the outcome. A nonzero count keeps all affected fields touched.

#### Default

```ts
false
```
