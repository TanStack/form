---
id: ReadonlyFormApi
title: ReadonlyFormApi
---

Defined in: [FormApi/FormApi.public.ts:310](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/FormApi.public.ts#L310)

A type helper for code that works with any form, regardless of its
values, errors, or submission metadata.

You can read and subscribe to state, restore defaults, validate, and
submit. You cannot supply replacement values or override submission
metadata through this type.

## Extended by

- [`FormApi`](FormApi.md)

## Properties

### atom

```ts
readonly atom: ReadonlyAtom<FormState<unknown, ScopedErrorTypes<ValidationIssue, ValidationIssue>>>;
```

Defined in: [FormApi/FormApi.public.ts:319](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/FormApi.public.ts#L319)

A read-only [TanStack Store](https://tanstack.com/store/latest/docs/overview)
atom containing the form's current state.

Use this atom to subscribe to changes in the form's state.

***

### defaultValues

```ts
readonly defaultValues: unknown;
```

Defined in: [FormApi/FormApi.public.ts:321](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/FormApi.public.ts#L321)

The values that `reset()` restores and `isDefaultValue` compares against.

***

### formId

```ts
readonly formId: string;
```

Defined in: [FormApi/FormApi.public.ts:325](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/FormApi.public.ts#L325)

The identifier supplied through `formId` or generated when the form was created.

***

### handleSubmit

```ts
handleSubmit: HandleSubmitFn<unknown, never>;
```

Defined in: [FormApi/FormApi.public.ts:378](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/FormApi.public.ts#L378)

Validates the current values and calls `onSubmit` if validation passes.

Each call captures the current values and the form's `onSubmitMeta`,
touches all fields, and cancels any previous form submission still
in progress. Later edits do not change the captured values.

Field validators run before form validators. The form waits for
`onSubmit` and, on failure, `onSubmitInvalid`. Exceptions from validation
or `onSubmit` reject the promise unless `onSubmitInvalid` calls
`preventThrow()`.

#### Remarks

**Important:** An empty array does not guarantee success. Cancellation
during validation resolves the promise with `[]`. Once callbacks start,
cancellation aborts their signal and prevents their results from
updating form state. The promise still waits for them.

#### Returns

The issues and error maps from validation and `onSubmit`.

***

### reset

```ts
reset: (values?, opts?) => void;
```

Defined in: [FormApi/FormApi.public.ts:343](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/FormApi.public.ts#L343)

Restores the form's defaults, clears errors and field metadata, and
cancels pending validation.

By default, reset clears the submission outcome and attempt count.
Pass `undefined` as the first argument to supply reset options.

#### Parameters

##### values?

`undefined`

##### opts?

[`FormResetOptions`](FormResetOptions.md)

#### Returns

`void`

#### Example

```ts
// Restore defaults and clear the submission outcome.
form.reset()

// Restore defaults and keep the submission outcome.
form.reset(undefined, { keepSubmission: true })
```

***

### state

```ts
readonly state: FormState<unknown, ScopedErrorTypes<ValidationIssue, ValidationIssue>>;
```

Defined in: [FormApi/FormApi.public.ts:312](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/FormApi.public.ts#L312)

The form's current values, validation results, and submission status.

***

### validate

```ts
validate: ValidateFn<unknown>;
```

Defined in: [FormApi/FormApi.public.ts:356](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/FormApi.public.ts#L356)

Runs the form validators enabled for `'change'` or `'blur'`.

Form validators can update both form and field errors. This method
skips field validators. Use `handleSubmit()` to run both field and
form validation for submission.

#### Returns

A flat array of issues and error maps from the validators
that ran. String errors become issue objects. Error maps retain
their field paths.
