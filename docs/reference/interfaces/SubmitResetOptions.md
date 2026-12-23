---
id: SubmitResetOptions
title: SubmitResetOptions
---

Defined in: [FormApi/FormApi.public.ts:180](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/FormApi.public.ts#L180)

Options for the `reset` helper in submission callbacks.

By default, the helper keeps the submission outcome and resets the
attempt count to zero.

## Properties

### discardSubmission?

```ts
optional discardSubmission?: boolean;
```

Defined in: [FormApi/FormApi.public.ts:199](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/FormApi.public.ts#L199)

Whether to clear the submission outcome and prevent this attempt
from updating it again.

#### Remarks

**Important:** When `true`, further calls to this attempt's `reset`
helper have no effect. On the client, the reset also aborts the
running submission callback's signal.

#### Default

```ts
false
```

***

### keepDefaultValues?

```ts
optional keepDefaultValues?: boolean;
```

Defined in: [FormApi/FormApi.public.ts:187](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/FormApi.public.ts#L187)

Whether to keep the current `defaultValues` when you pass new values.
If you keep the defaults, the next `reset()` restores them.

#### Default

```ts
false
```

***

### keepSubmissionAttempts?

```ts
optional keepSubmissionAttempts?: boolean;
```

Defined in: [FormApi/FormApi.public.ts:206](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/FormApi.public.ts#L206)

Whether to keep `submissionAttempts` even if you discard the submission.
If the count is greater than zero, fields remain touched.

#### Default

```ts
false
```
