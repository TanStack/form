---
id: FormResetOptions
title: FormResetOptions
---

Defined in: [FormApi/FormApi.public.ts:159](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/FormApi.public.ts#L159)

What to keep when calling `form.reset()` or `group.reset()`.

Resetting the entire form always clears each group's submission
outcome and attempt count.

## Properties

### keepDefaultValues?

```ts
optional keepDefaultValues?: boolean;
```

Defined in: [FormApi/FormApi.public.ts:166](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/FormApi.public.ts#L166)

Whether to keep the existing defaults when you supply new values.
If `true`, the next `reset()` restores those defaults.

#### Default

```ts
false
```

***

### keepSubmission?

```ts
optional keepSubmission?: boolean;
```

Defined in: [FormApi/FormApi.public.ts:176](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/FormApi.public.ts#L176)

Whether to keep the last submission outcome and allow a running
submission callback to update it.

A reset still cancels an attempt that is validating. To keep the
attempt count too, set `keepSubmissionAttempts: true`.

#### Default

```ts
false
```

***

### keepSubmissionAttempts?

```ts
optional keepSubmissionAttempts?: boolean;
```

Defined in: [FormApi/FormApi.public.ts:183](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/FormApi.public.ts#L183)

Whether to keep the submission attempt count, independently of
`keepSubmission`. A nonzero count keeps all affected fields touched.

#### Default

```ts
false
```
