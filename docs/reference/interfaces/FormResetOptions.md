---
id: FormResetOptions
title: FormResetOptions
---

Defined in: [FormApi/FormApi.public.ts:150](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/FormApi.public.ts#L150)

What to keep when resetting a form or form group.

Resetting the whole form always clears each group's submission outcome
and attempt count.

## Properties

### keepDefaultValues?

```ts
optional keepDefaultValues?: boolean;
```

Defined in: [FormApi/FormApi.public.ts:157](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/FormApi.public.ts#L157)

Whether to keep the current `defaultValues` when you pass new values.
If you keep the defaults, the next `reset()` restores them.

#### Default

```ts
false
```

***

### keepSubmission?

```ts
optional keepSubmission?: boolean;
```

Defined in: [FormApi/FormApi.public.ts:164](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/FormApi.public.ts#L164)

Whether to keep the last submission outcome and let running submission
callbacks update it. Reset still cancels pending validation.

#### Default

```ts
false
```

***

### keepSubmissionAttempts?

```ts
optional keepSubmissionAttempts?: boolean;
```

Defined in: [FormApi/FormApi.public.ts:171](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/FormApi.public.ts#L171)

Whether to keep `submissionAttempts` independently of `keepSubmission`.
If the count is greater than zero, fields remain touched.

#### Default

```ts
false
```
