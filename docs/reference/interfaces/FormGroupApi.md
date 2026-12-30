---
id: FormGroupApi
title: FormGroupApi
---

Defined in: [FormGroupApi/FormGroupApi.public.ts:493](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormGroupApi/FormGroupApi.public.ts#L493)

Access to the values and state of part of a form. Use the group to
validate, submit, or reset its fields independently.

## Type Parameters

### TGroupValue

`TGroupValue`

Library-managed. Do not specify explicitly.

### TGroupError

`TGroupError` *extends* [`ScopedErrorTypes`](ScopedErrorTypes.md)

Library-managed. Do not specify explicitly.

### TForm

`TForm`

Library-managed. Do not specify explicitly.

## Properties

### form

```ts
readonly form: TForm;
```

Defined in: [FormGroupApi/FormGroupApi.public.ts:499](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormGroupApi/FormGroupApi.public.ts#L499)

The form that contains the group.

***

### handleSubmit

```ts
handleSubmit: HandleSubmitFn<TGroupValue, SubmitMetaOf<TForm>>;
```

Defined in: [FormGroupApi/FormGroupApi.public.ts:575](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormGroupApi/FormGroupApi.public.ts#L575)

Validates the group's current values and calls the group's `onSubmit`
if validation passes.

Each call cancels any pending submission for this group and touches
all fields in the group. Later edits do not cancel the attempt or
change its captured values. The form and other groups submit independently.

Field validators run before group validators. Both run on submission
by default, regardless of their `triggers`. Use `skipOnSubmit` to opt out.

The group waits for `onSubmit` and stores errors it returns through
`createValidationError` or `createErrorMap`. If validation or `onSubmit`
fails, the group waits for `onSubmitInvalid`. Exceptions reject the
promise unless `onSubmitInvalid` calls `preventThrow()`.

#### Remarks

**Important:** An empty array does not guarantee success. Cancellation
during validation resolves the promise with `[]`. Once callbacks start,
cancellation aborts their signal and prevents their results from
updating group state. The promise still waits for them.

Unmounting or resetting the group or form also cancels the attempt.
To keep a running callback's outcome when resetting the group, pass
`keepSubmission: true` to `group.reset()`.

#### Param

**meta**

Metadata for this attempt. Omitting it or passing
`undefined` uses the form's current `onSubmitMeta`.

#### Returns

A flat array of issues and error maps from field and group
validation and the group's `onSubmit`. Field paths are relative to
the group.

#### Example

```ts
// Configure the default intent on the form.
type Meta = { intent: 'save' | 'continue' }
formOptions({
  defaultValues: { guestDetails: { name: '' } },
  onSubmitMeta: { intent: 'save' } as Meta,
})

// Submit the group with the form's default intent.
await group.handleSubmit()

// Override the intent for this group submission only.
await group.handleSubmit({ intent: 'continue' })
```

***

### name

```ts
readonly name: string;
```

Defined in: [FormGroupApi/FormGroupApi.public.ts:504](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormGroupApi/FormGroupApi.public.ts#L504)

The group's current field path in the form. For a group attached to
an array item, the index changes when the item moves.

***

### reset

```ts
reset: ResetFn<TGroupValue>;
```

Defined in: [FormGroupApi/FormGroupApi.public.ts:610](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormGroupApi/FormGroupApi.public.ts#L610)

Restores the group's defaults or replaces its values. Cancels pending
group and field validation, clears errors from the group's validators
and `onSubmit`, and marks the group pristine.

Values you supply become the new defaults at the group's path in the
form unless you set `keepDefaultValues: true`.

By default, reset clears the group's submission outcome and sets
`submissionAttempts` to zero. Set `keepSubmission` to keep the outcome
and `keepSubmissionAttempts` to keep the count. A nonzero group or
form attempt count keeps all fields in the group touched.

#### Remarks

**Important:** Reset aborts a running group submission callback's
signal and prevents its result from updating the group unless you
set `keepSubmission: true`. Reset returns immediately.
`group.handleSubmit()` still waits for the callback.

#### Example

```ts
// Discard edits to this group.
group.reset()

// Make the saved values the group's new defaults.
group.reset(savedGuest)

// Load a draft that the next reset() will discard.
group.reset(draftGuest, { keepDefaultValues: true })

// Restore defaults and keep the group's submission outcome.
group.reset(undefined, { keepSubmission: true })
```

***

### state

```ts
readonly state: FormGroupState<TGroupValue, TGroupError>;
```

Defined in: [FormGroupApi/FormGroupApi.public.ts:509](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormGroupApi/FormGroupApi.public.ts#L509)

The group's current values, validation results, and submission status.

***

### store

```ts
store: ReadonlyAtom<FormGroupState<TGroupValue, TGroupError>>;
```

Defined in: [FormGroupApi/FormGroupApi.public.ts:507](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormGroupApi/FormGroupApi.public.ts#L507)

A read-only TanStack Store you can subscribe to for group state changes.

***

### validate

```ts
validate: (signal) => Promise<FormattedValidationError<TGroupValue>[]>;
```

Defined in: [FormGroupApi/FormGroupApi.public.ts:524](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormGroupApi/FormGroupApi.public.ts#L524)

Runs the group validators enabled for `'change'` or `'blur'`.

Group validators can update errors on the group and its fields.
This method skips field and form validators. Use `group.handleSubmit()`
to run both field and group validation for submission.

#### Parameters

##### signal

[`DynamicValidatorTriggers`](../type-aliases/DynamicValidatorTriggers.md)

The event to use when selecting validators.

#### Returns

`Promise`\<[`FormattedValidationError`](../type-aliases/FormattedValidationError.md)\<`TGroupValue`\>[]\>

A flat array of issues and error maps from the validators
that ran. String errors become issue objects. Field paths in error
maps are relative to the group.

***

### value

```ts
readonly value: TGroupValue;
```

Defined in: [FormGroupApi/FormGroupApi.public.ts:511](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormGroupApi/FormGroupApi.public.ts#L511)

The group's current values. Equivalent to `group.state.values`.
