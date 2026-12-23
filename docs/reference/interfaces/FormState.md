---
id: FormState
title: FormState
---

Defined in: [FormApi/FormApi.public.ts:29](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/FormApi.public.ts#L29)

Current form values, validation status, and submission metadata.

Read the state through `formApi.state`, or subscribe to `formApi.atom` to
observe changes.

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
canSubmit: boolean;
```

Defined in: [FormApi/FormApi.public.ts:101](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/FormApi.public.ts#L101)

Whether the form has no stored validation errors and no submission is in
progress. Equivalent to `isValid && !isSubmitting`.

- Defaults to `true`, even when no values have changed. Check `isPristine` separately if submission requires edited values.
- Pending validation alone does not make this `false`. Use `isValidating` for that instead.

#### Remarks

**Important:** `formApi.handleSubmit()` remains callable when this is `false`.
Submission runs all field and form validators by default unless they set `skipOnSubmit`.

***

### errors

```ts
errors: FallbackToValidationIssue<TFormError extends ScopedErrorTypes<TError, any> ? TError : never>[];
```

Defined in: [FormApi/FormApi.public.ts:74](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/FormApi.public.ts#L74)

Form-level validation issues from form validators and `onSubmit`.

- Issues are flattened in validator order, with `onSubmit` issues last.
- Field and form group errors are exposed through their APIs and excluded
  from this array.

***

### isDefaultValue

```ts
isDefaultValue: boolean;
```

Defined in: [FormApi/FormApi.public.ts:66](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/FormApi.public.ts#L66)

Whether current values deeply equal `formApi.defaultValues`.

Returning values to their defaults makes this `true` even when `isDirty`
remains `true`.

***

### isDirty

```ts
isDirty: boolean;
```

Defined in: [FormApi/FormApi.public.ts:53](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/FormApi.public.ts#L53)

Whether a value update has marked the form dirty.

- Field changes mark the form dirty by default.
- Returning values to their defaults leaves this `true`.
- Resetting the form clears this flag.
- Use `isDefaultValue` to compare current values with their defaults.

***

### isInvalid

```ts
isInvalid: boolean;
```

Defined in: [FormApi/FormApi.public.ts:89](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/FormApi.public.ts#L89)

Whether the form, a field, or a form group has a stored validation error.
Equivalent to `!isValid`.

Field `errorVisibility` does not affect this flag.

***

### isPristine

```ts
isPristine: boolean;
```

Defined in: [FormApi/FormApi.public.ts:59](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/FormApi.public.ts#L59)

Whether the form has not been marked dirty. Equivalent to `!isDirty`.

Use `isDefaultValue` to compare current values with their defaults.

***

### isSubmitSuccessful

```ts
isSubmitSuccessful: boolean;
```

Defined in: [FormApi/FormApi.public.ts:125](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/FormApi.public.ts#L125)

Whether the last completed form submission succeeded.

Success requires validation to pass and `onSubmit` to finish without
validation errors or exceptions.

- The previous result remains while a new attempt runs.
- Superseded or canceled attempts cannot update this flag.
- A restored server submission sets the initial outcome.

***

### isSubmitted

```ts
isSubmitted: boolean;
```

Defined in: [FormApi/FormApi.public.ts:114](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/FormApi.public.ts#L114)

Whether a submission has completed, including a failed submission.
Canceled attempts leave the previous outcome unchanged. Reset clears
both outcome flags unless you pass `keepSubmission: true`.

***

### isSubmitting

```ts
isSubmitting: boolean;
```

Defined in: [FormApi/FormApi.public.ts:108](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/FormApi.public.ts#L108)

Whether a form submission is in progress.

This includes validation and waiting for `onSubmit` or `onSubmitInvalid`
to finish.

***

### isTouched

```ts
isTouched: boolean;
```

Defined in: [FormApi/FormApi.public.ts:44](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/FormApi.public.ts#L44)

Whether at least one field is touched.

- Field changes and blurs mark fields touched by default.
- Attempting to submit the form touches all fields.
- Resetting the form clears touched state

***

### isValid

```ts
isValid: boolean;
```

Defined in: [FormApi/FormApi.public.ts:82](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/FormApi.public.ts#L82)

Whether the form, its fields, and its form groups have no stored validation
errors. Equivalent to `!isInvalid`.

- Validation does not need to have run for this to be `true`.
- Field `errorVisibility` does not affect this flag.

***

### isValidating

```ts
isValidating: boolean;
```

Defined in: [FormApi/FormApi.public.ts:132](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/FormApi.public.ts#L132)

Whether any form, form group, or field validation is pending.

This remains `true` until all pending validation finishes or is canceled.
Pending validation alone does not make `canSubmit` `false`.

***

### submissionAttempts

```ts
submissionAttempts: number;
```

Defined in: [FormApi/FormApi.public.ts:141](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/FormApi.public.ts#L141)

Number of form submission attempts recorded, including failed or canceled
attempts.

- Each `handleSubmit()` call increments the count before validation.
- `formApi.reset()` sets the count to `0` unless you keep submission attempts.
- Form group submissions do not increment this count.

***

### values

```ts
values: TFormData;
```

Defined in: [FormApi/FormApi.public.ts:36](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/FormApi.public.ts#L36)

The current values of the form.
