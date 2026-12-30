---
id: FormState
title: FormState
---

Defined in: [FormApi/FormApi.public.ts:30](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/FormApi.public.ts#L30)

The form's current values, validation results, and submission status.

Read `form.state` for the current state or subscribe to `form.atom` for
updates. Treat the state as read-only. Use form or field methods to
change values.

## Type Parameters

### TFormData

`TFormData`

Library-managed. Do not specify explicitly.

### TFormError

`TFormError` *extends* [`ScopedErrorTypes`](ScopedErrorTypes.md)

Library-managed. Do not specify explicitly.

## Properties

### canSubmit

```ts
readonly canSubmit: boolean;
```

Defined in: [FormApi/FormApi.public.ts:105](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/FormApi.public.ts#L105)

Whether the form is valid and no form submission is in progress.

Use this to enable a submit button. A pristine form or one with pending
validation can still have `canSubmit` set to `true`. Also check `isDirty`
if you require edits, or `isValidating` if you want to wait for validation.

Equivalent to `isValid && !isSubmitting`.

#### Remarks

**Important:** `handleSubmit()` starts a new attempt even when this is `false`.

***

### errors

```ts
readonly errors: FallbackToValidationIssue<TFormError extends ScopedErrorTypes<TError, any> ? TError : never>[];
```

Defined in: [FormApi/FormApi.public.ts:76](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/FormApi.public.ts#L76)

Validation issues reported on the form by validators and `onSubmit`.

Errors reported only on fields or groups can make `isInvalid` true
even when this array is empty.

***

### isDefaultValue

```ts
readonly isDefaultValue: boolean;
```

Defined in: [FormApi/FormApi.public.ts:69](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/FormApi.public.ts#L69)

Whether the current values deeply equal `form.defaultValues`.

Changing values back to their defaults makes this `true` even if
`isDirty` is still `true`.

***

### isDirty

```ts
readonly isDirty: boolean;
```

Defined in: [FormApi/FormApi.public.ts:53](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/FormApi.public.ts#L53)

Whether a change has marked the form dirty.

Field changes mark the form dirty by default. Changing values back to
their defaults leaves the form dirty. Resetting the form clears this flag.

Use `isDefaultValue` to check whether the values match their defaults.

Opposite of `isPristine`.

***

### isInvalid

```ts
readonly isInvalid: boolean;
```

Defined in: [FormApi/FormApi.public.ts:92](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/FormApi.public.ts#L92)

Whether the form, any field, or any group has a validation error.

Errors hidden by `errorVisibility` still count.

Opposite of `isValid`.

***

### isPristine

```ts
readonly isPristine: boolean;
```

Defined in: [FormApi/FormApi.public.ts:62](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/FormApi.public.ts#L62)

Whether the form has not been marked dirty.

A reset marks the form pristine even if you supply values that differ
from the defaults. Use `isDefaultValue` to check for that difference.

Opposite of `isDirty`.

***

### isSubmitSuccessful

```ts
readonly isSubmitSuccessful: boolean;
```

Defined in: [FormApi/FormApi.public.ts:136](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/FormApi.public.ts#L136)

Whether the last completed form submission succeeded.

Validation must pass and `onSubmit`, if provided, must finish without
reporting errors or throwing. A new attempt leaves the previous outcome
in place until it finishes. A canceled attempt cannot record an outcome.

The initial outcome can come from `serverState`.

***

### isSubmitted

```ts
readonly isSubmitted: boolean;
```

Defined in: [FormApi/FormApi.public.ts:126](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/FormApi.public.ts#L126)

Whether a form submission has completed, successfully or otherwise.

This stays `true` during subsequent submission attempts.
Use `isSubmitSuccessful` to check the outcome of the last
completed submission.

***

### isSubmitting

```ts
readonly isSubmitting: boolean;
```

Defined in: [FormApi/FormApi.public.ts:118](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/FormApi.public.ts#L118)

Whether a form submission is in progress.

This stays `true` throughout the following steps.

1. The form validates its fields.
2. The form runs its own validators.
3. If validation succeeds, the form waits for `onSubmit` to finish.
4. If validation or `onSubmit` fails, the form waits for `onSubmitInvalid` to finish.

This flag tracks only the current submission attempt.

***

### isTouched

```ts
readonly isTouched: boolean;
```

Defined in: [FormApi/FormApi.public.ts:42](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/FormApi.public.ts#L42)

Whether any field is touched.

Changing or blurring a field touches it by default. A form submission
attempt touches all fields.

***

### isValid

```ts
readonly isValid: boolean;
```

Defined in: [FormApi/FormApi.public.ts:84](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/FormApi.public.ts#L84)

Whether the form, its fields, and its groups have no known validation errors.

Errors hidden by `errorVisibility` still count.

Opposite of `isInvalid`.

***

### isValidating

```ts
readonly isValidating: boolean;
```

Defined in: [FormApi/FormApi.public.ts:142](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/FormApi.public.ts#L142)

Whether validation is pending for the form, a group, or a field.

Pending validation alone does not make `canSubmit` false.

***

### submissionAttempts

```ts
readonly submissionAttempts: number;
```

Defined in: [FormApi/FormApi.public.ts:150](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/FormApi.public.ts#L150)

The number of form submission attempts, including failed and canceled
attempts. Group submissions have their own counts.

Each `handleSubmit()` call increments the count before validation.
A reset sets it to zero unless you set `keepSubmissionAttempts: true`.

***

### values

```ts
readonly values: TFormData;
```

Defined in: [FormApi/FormApi.public.ts:35](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/FormApi.public.ts#L35)

The current values of all fields.
