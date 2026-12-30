---
id: FormGroupState
title: FormGroupState
---

Defined in: [FormGroupApi/FormGroupApi.public.ts:375](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormGroupApi/FormGroupApi.public.ts#L375)

The group's current values, validation results, and submission state.

## Type Parameters

### TGroupValue

`TGroupValue`

Library-managed. Do not specify explicitly.

### TGroupError

`TGroupError` *extends* [`ScopedErrorTypes`](ScopedErrorTypes.md)

Library-managed. Do not specify explicitly.

## Properties

### canSubmit

```ts
canSubmit: boolean;
```

Defined in: [FormGroupApi/FormGroupApi.public.ts:447](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormGroupApi/FormGroupApi.public.ts#L447)

Whether the group is valid with no pending validation in the group
and no group submission in progress.

Use this to enable a group submit button. Also check `isDirty` if you
require edits.

Equivalent to `isValid && !isValidating && !isSubmitting`.

#### Remarks

**Important:** Calling `group.handleSubmit()` starts a new attempt
even when this is `false`.

***

### errors

```ts
errors: FallbackToValidationIssue<TGroupError["selfError"]>[];
```

Defined in: [FormGroupApi/FormGroupApi.public.ts:390](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormGroupApi/FormGroupApi.public.ts#L390)

Validation issues reported on the group by its validators and
`onSubmit` callback.

Errors reported only on fields can make `isInvalid` true even when
this array is empty.

***

### isDirty

```ts
isDirty: boolean;
```

Defined in: [FormGroupApi/FormGroupApi.public.ts:408](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormGroupApi/FormGroupApi.public.ts#L408)

Whether a change has marked the group dirty.

Field changes in the group mark it dirty by default. Changing values
back to their defaults leaves the group dirty. Resetting the group
or the form clears this flag.

Opposite of `isPristine`.

***

### isInvalid

```ts
isInvalid: boolean;
```

Defined in: [FormGroupApi/FormGroupApi.public.ts:433](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormGroupApi/FormGroupApi.public.ts#L433)

Whether the group or any of its fields has a validation error.

Errors hidden by `errorVisibility` still count.

Opposite of `isValid`.

***

### isPristine

```ts
isPristine: boolean;
```

Defined in: [FormGroupApi/FormGroupApi.public.ts:417](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormGroupApi/FormGroupApi.public.ts#L417)

Whether the group has not been marked dirty.

A reset marks the group pristine even if you supply values that
differ from the defaults.

Opposite of `isDirty`.

***

### isSubmitSuccessful

```ts
isSubmitSuccessful: boolean;
```

Defined in: [FormGroupApi/FormGroupApi.public.ts:471](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormGroupApi/FormGroupApi.public.ts#L471)

Whether the last completed group submission succeeded.

Validation must pass and `onSubmit`, if provided, must finish without
reporting errors or throwing. A new attempt leaves the previous outcome
in place until it finishes. A canceled attempt cannot record an outcome.

***

### isSubmitted

```ts
isSubmitted: boolean;
```

Defined in: [FormGroupApi/FormGroupApi.public.ts:463](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormGroupApi/FormGroupApi.public.ts#L463)

Whether a group submission has completed, successfully or otherwise.

This stays `true` during subsequent attempts. Use `isSubmitSuccessful`
to check the outcome of the last completed group submission.

***

### isSubmitting

```ts
isSubmitting: boolean;
```

Defined in: [FormGroupApi/FormGroupApi.public.ts:456](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormGroupApi/FormGroupApi.public.ts#L456)

Whether a group submission is in progress.

This stays `true` while the group validates its fields, runs its own
validators, and waits for `onSubmit` or `onSubmitInvalid` to finish.

This flag tracks only the group's current submission attempt.

***

### isTouched

```ts
isTouched: boolean;
```

Defined in: [FormGroupApi/FormGroupApi.public.ts:398](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormGroupApi/FormGroupApi.public.ts#L398)

Whether any field in the group is touched.

Changing or blurring a field touches it by default. A group submission
attempt touches all fields in the group. A form submission attempt
touches all fields in the form.

***

### isValid

```ts
isValid: boolean;
```

Defined in: [FormGroupApi/FormGroupApi.public.ts:425](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormGroupApi/FormGroupApi.public.ts#L425)

Whether the group and its fields have no known validation errors.

Errors hidden by `errorVisibility` still count.

Opposite of `isInvalid`.

***

### isValidating

```ts
isValidating: boolean;
```

Defined in: [FormGroupApi/FormGroupApi.public.ts:473](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormGroupApi/FormGroupApi.public.ts#L473)

Whether validation is pending for the group or any of its fields.

***

### meta

```ts
meta: unknown;
```

Defined in: [FormGroupApi/FormGroupApi.public.ts:382](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormGroupApi/FormGroupApi.public.ts#L382)

Field metadata for the group's path in the form.

***

### submissionAttempts

```ts
submissionAttempts: number;
```

Defined in: [FormGroupApi/FormGroupApi.public.ts:482](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormGroupApi/FormGroupApi.public.ts#L482)

The number of group submission attempts, including failed and canceled
attempts. Submitting the form does not increment this count.

Each `group.handleSubmit()` call increments the count before validation.
A group reset sets it to zero unless you set `keepSubmissionAttempts: true`.
A form reset always clears the group's count.

***

### values

```ts
values: TGroupValue;
```

Defined in: [FormGroupApi/FormGroupApi.public.ts:380](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormGroupApi/FormGroupApi.public.ts#L380)

The current values of the fields in the group.
