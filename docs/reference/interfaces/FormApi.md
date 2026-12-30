---
id: FormApi
title: FormApi
---

Defined in: [FormApi/FormApi.public.ts:392](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/FormApi.public.ts#L392)

The API for reading form state, updating fields and arrays, validating,
resetting, and submitting a form.

Use [ReadonlyFormApi](ReadonlyFormApi.md) for code that works with any form without
knowing its value or submission metadata types.

## Extends

- [`ReadonlyFormApi`](ReadonlyFormApi.md).[`FormApiFieldMethods`](FormApiFieldMethods.md)\<`TFormData`\>.[`FormApiArrayMethods`](FormApiArrayMethods.md)\<`TFormData`\>

## Type Parameters

### TFormData

`TFormData`

Library-managed. Do not specify explicitly.

### TFormError

`TFormError` *extends* [`ScopedErrorTypes`](ScopedErrorTypes.md)

Library-managed. Do not specify explicitly.

### TSubmitMeta

`TSubmitMeta` = `undefined`

Library-managed. Do not specify explicitly.

## Properties

### atom

```ts
atom: ReadonlyAtom<FormState<TFormData, TFormError>>;
```

Defined in: [FormApi/FormApi.public.ts:408](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/FormApi.public.ts#L408)

A read-only [TanStack Store](https://tanstack.com/store/latest/docs/overview)
atom containing the form's current state.

Use this atom to subscribe to changes in the form's state.

#### Overrides

[`ReadonlyFormApi`](ReadonlyFormApi.md).[`atom`](ReadonlyFormApi.md#atom)

***

### clearFieldValues

```ts
clearFieldValues: ClearFieldValuesFn<TFormData>;
```

Defined in: [FormApi/FormApiArrayMethods.types.public.ts:411](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/FormApiArrayMethods.types.public.ts#L411)

Removes every element from an array field.

A runtime value that is not an array produces a warning and is left
unchanged. By default, the update marks the array field as touched and
dirty, notifies change listeners, and runs change validation.

#### Example

```ts
// items: ['first', 'second']
formApi.clearFieldValues('items')
// items: []
```

#### Inherited from

[`FormApiArrayMethods`](FormApiArrayMethods.md).[`clearFieldValues`](FormApiArrayMethods.md#clearfieldvalues)

***

### defaultValues

```ts
readonly defaultValues: TFormData;
```

Defined in: [FormApi/FormApi.public.ts:422](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/FormApi.public.ts#L422)

The values that `reset()` restores and `isDefaultValue` compares against.

Calling `reset(values)` replaces these defaults unless you set
`keepDefaultValues: true`.

#### Overrides

[`ReadonlyFormApi`](ReadonlyFormApi.md).[`defaultValues`](ReadonlyFormApi.md#defaultvalues)

***

### filterFieldValues

```ts
filterFieldValues: FilterFieldValuesFn<TFormData>;
```

Defined in: [FormApi/FormApiArrayMethods.types.public.ts:466](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/FormApiArrayMethods.types.public.ts#L466)

Keeps the elements that satisfy a predicate.

`options.thisArg` sets the predicate's `this` value. A runtime value that is
not an array produces a warning and is left unchanged. By default, the
update marks the array field as touched and dirty, notifies change
listeners, and runs change validation.

#### Example

```ts
// items: [1, 2, 3, 4]
formApi.filterFieldValues('items', (item) => item % 2 === 0)
// items: [2, 4]
```

#### Inherited from

[`FormApiArrayMethods`](FormApiArrayMethods.md).[`filterFieldValues`](FormApiArrayMethods.md#filterfieldvalues)

***

### formId

```ts
readonly formId: string;
```

Defined in: [FormApi/FormApi.public.ts:427](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/FormApi.public.ts#L427)

The form's identifier. If you omit `formId`, the form generates one
when created. It keeps that identifier until you supply a new one.

#### Overrides

[`ReadonlyFormApi`](ReadonlyFormApi.md).[`formId`](ReadonlyFormApi.md#formid)

***

### getFieldValue

```ts
getFieldValue: GetFieldValueFn<TFormData>;
```

Defined in: [FormApi/FormApiFieldMethods.types.public.ts:122](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/FormApiFieldMethods.types.public.ts#L122)

Reads the current value at a field path.

This is a read-only operation and does not create a `FieldApi` for the path.

#### Example

```ts
const name = formApi.getFieldValue('profile.name')
```

#### Returns

The current value at the path, or `undefined` when the path cannot
be resolved at runtime.

#### Inherited from

[`FormApiFieldMethods`](FormApiFieldMethods.md).[`getFieldValue`](FormApiFieldMethods.md#getfieldvalue)

***

### handleSubmit

```ts
handleSubmit: HandleSubmitFn<TFormData, TSubmitMeta>;
```

Defined in: [FormApi/FormApi.public.ts:491](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/FormApi.public.ts#L491)

Validates the current values and calls `onSubmit` if validation passes.

Each call starts a new attempt, cancels any pending form submission,
and marks all fields as touched. Later edits do not cancel the attempt
or change its captured values. Group submissions run independently.

Field validators run before form validators. Validators run on submit
by default, regardless of their `triggers`. Use `skipOnSubmit` to opt out.

The form waits for `onSubmit` and stores errors it returns through
`createValidationError` or `createErrorMap`. If validation or `onSubmit`
fails, the form waits for `onSubmitInvalid`. Exceptions reject the
promise unless `onSubmitInvalid` calls `preventThrow()`.

#### Remarks

**Important:** An empty array does not guarantee success. Cancellation
during validation resolves the promise with `[]`. Once callbacks start,
cancellation aborts their signal and prevents their results from
updating form state. The promise still waits for them.

Unmounting or resetting the form also cancels the attempt. To keep a
running callback's outcome when resetting, pass `keepSubmission: true`.

#### Param

**meta**

Metadata for this attempt. Omitting it or passing
`undefined` uses the form's current `onSubmitMeta`.

#### Returns

A flat array of issues and error maps from field and form
validation and `onSubmit`. String errors become issue objects.

#### Example

```ts
// Configure the default submission intent.
type Meta = { intent: 'save' | 'publish' }
formOptions({
  defaultValues: { title: '' },
  onSubmitMeta: { intent: 'save' } as Meta,
  onSubmit: async ({ value, meta }) => {
    await saveArticle(value, meta.intent)
  },
})

// Save a draft using the default intent.
await form.handleSubmit()

// Override the intent for this submission only.
await form.handleSubmit({ intent: 'publish' })
```

#### Overrides

[`ReadonlyFormApi`](ReadonlyFormApi.md).[`handleSubmit`](ReadonlyFormApi.md#handlesubmit)

***

### insertFieldValue

```ts
insertFieldValue: InsertFieldValueFn<TFormData>;
```

Defined in: [FormApi/FormApiArrayMethods.types.public.ts:395](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/FormApiArrayMethods.types.public.ts#L395)

Inserts an element at an index in an array field.

The index must be between `0` and `array.length`; passing `array.length`
appends the element. An out-of-range index or a runtime value that is not
an array produces a warning and leaves the value unchanged.

By default, the update marks the array field as touched and dirty, notifies
change listeners, and runs change validation.

#### Example

```ts
// items: ['first', 'second']
formApi.insertFieldValue('items', 1, 'new item')
// items: ['first', 'new item', 'second']
```

#### Inherited from

[`FormApiArrayMethods`](FormApiArrayMethods.md).[`insertFieldValue`](FormApiArrayMethods.md#insertfieldvalue)

***

### moveFieldValue

```ts
moveFieldValue: MoveFieldValueFn<TFormData>;
```

Defined in: [FormApi/FormApiArrayMethods.types.public.ts:360](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/FormApiArrayMethods.types.public.ts#L360)

Moves an element to another index in an array field.

Both indices must be between `0` and `array.length - 1`. Passing equal
indices does nothing. Out-of-range indices or a runtime value that is not
an array produce a warning and leave the value unchanged.

By default, the update marks the array field as touched and dirty, notifies
change listeners, and runs change validation.

#### Example

```ts
// items: ['first', 'second', 'third']
formApi.moveFieldValue('items', 0, 2)
// items: ['second', 'third', 'first']
```

#### Inherited from

[`FormApiArrayMethods`](FormApiArrayMethods.md).[`moveFieldValue`](FormApiArrayMethods.md#movefieldvalue)

***

### pushFieldValue

```ts
pushFieldValue: PushFieldValueFn<TFormData>;
```

Defined in: [FormApi/FormApiArrayMethods.types.public.ts:376](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/FormApiArrayMethods.types.public.ts#L376)

Appends an element to an array field.

A runtime value that is not an array produces a warning and is left
unchanged. By default, the update marks the array field as touched and
dirty, notifies change listeners, and runs change validation.

#### Example

```ts
// items: ['first', 'second']
formApi.pushFieldValue('items', 'new item')
// items: ['first', 'second', 'new item']
```

#### Inherited from

[`FormApiArrayMethods`](FormApiArrayMethods.md).[`pushFieldValue`](FormApiArrayMethods.md#pushfieldvalue)

***

### removeFieldValue

```ts
removeFieldValue: RemoveFieldValueFn<TFormData>;
```

Defined in: [FormApi/FormApiArrayMethods.types.public.ts:430](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/FormApiArrayMethods.types.public.ts#L430)

Removes an element from an array field.

The index must be between `0` and `array.length - 1`. An out-of-range index
or a runtime value that is not an array produces a warning and leaves the
value unchanged.

By default, the update marks the array field as touched and dirty, notifies
change listeners, and runs change validation.

#### Example

```ts
// items: ['first', 'second', 'third']
formApi.removeFieldValue('items', 1)
// items: ['first', 'third']
```

#### Inherited from

[`FormApiArrayMethods`](FormApiArrayMethods.md).[`removeFieldValue`](FormApiArrayMethods.md#removefieldvalue)

***

### replaceFieldValue

```ts
replaceFieldValue: ReplaceFieldValueFn<TFormData>;
```

Defined in: [FormApi/FormApiArrayMethods.types.public.ts:449](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/FormApiArrayMethods.types.public.ts#L449)

Replaces the element at an index in an array field.

The index must be between `0` and `array.length - 1`. An out-of-range index
or a runtime value that is not an array produces a warning and leaves the
value unchanged.

By default, the update marks the array field as touched and dirty, notifies
change listeners, and runs change validation.

#### Example

```ts
// items: ['first', 'second', 'third']
formApi.replaceFieldValue('items', 1, 'new item')
// items: ['first', 'new item', 'third']
```

#### Inherited from

[`FormApiArrayMethods`](FormApiArrayMethods.md).[`replaceFieldValue`](FormApiArrayMethods.md#replacefieldvalue)

***

### reset

```ts
reset: ResetFn<TFormData>;
```

Defined in: [FormApi/FormApi.public.ts:526](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/FormApi.public.ts#L526)

Restores the current defaults or replaces the form's values. Clears
field metadata and errors, cancels pending validation, and marks the
form pristine.

Values you supply become the new defaults unless you set
`keepDefaultValues: true`.

By default, reset clears the submission outcome and sets
`submissionAttempts` to zero. Set `keepSubmission` to keep the outcome
and `keepSubmissionAttempts` to keep the count. A form reset always
clears both for every group.

#### Remarks

**Important:** Reset aborts a running submission callback's signal and
prevents its result from updating the form unless you set
`keepSubmission: true`. Reset returns immediately. `handleSubmit()`
still waits for the callback.

#### Example

```ts
// Discard edits and restore the current defaults.
form.reset()

// Make the saved values the defaults for future resets.
form.reset(savedValues)

// Load a draft that the next reset() will discard.
form.reset(draft, { keepDefaultValues: true })

// Restore defaults and keep the submission outcome.
form.reset(undefined, { keepSubmission: true })
```

#### Overrides

[`ReadonlyFormApi`](ReadonlyFormApi.md).[`reset`](ReadonlyFormApi.md#reset)

***

### resetField

```ts
resetField: ResetFieldFn<TFormData>;
```

Defined in: [FormApi/FormApiFieldMethods.types.public.ts:137](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/FormApiFieldMethods.types.public.ts#L137)

Restores a field path from `defaultValues` and resets state for its field
subtree.

Existing `FieldApi` instances at or below the path remain mounted.
Form-wide dirty history remains unchanged; use `formApi.reset()` to clear
it.

#### Example

```ts
formApi.resetField('password', { keepErrors: true })
```

#### Inherited from

[`FormApiFieldMethods`](FormApiFieldMethods.md).[`resetField`](FormApiFieldMethods.md#resetfield)

***

### setFieldValue

```ts
setFieldValue: SetFieldValueFn<TFormData>;
```

Defined in: [FormApi/FormApiFieldMethods.types.public.ts:107](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/FormApiFieldMethods.types.public.ts#L107)

Updates the current value at a field path.

The next value may be supplied directly or calculated from the current
value. By default, the update marks the field as touched and dirty,
notifies change listeners, and runs change validation.

#### Example

```ts
formApi.setFieldValue('profile.name', 'Ada')
formApi.setFieldValue('visitCount', (count) => count + 1)
```

#### Inherited from

[`FormApiFieldMethods`](FormApiFieldMethods.md).[`setFieldValue`](FormApiFieldMethods.md#setfieldvalue)

***

### state

```ts
readonly state: FormState<TFormData, TFormError>;
```

Defined in: [FormApi/FormApi.public.ts:415](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/FormApi.public.ts#L415)

The form's current values, validation results, and submission status.

Use form or field methods to update values. Subscribe to `form.atom`
to observe changes.

#### Overrides

[`ReadonlyFormApi`](ReadonlyFormApi.md).[`state`](ReadonlyFormApi.md#state)

***

### swapFieldValues

```ts
swapFieldValues: SwapFieldValuesFn<TFormData>;
```

Defined in: [FormApi/FormApiArrayMethods.types.public.ts:341](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/FormApiArrayMethods.types.public.ts#L341)

Swaps two elements in an array field.

Both indices must be between `0` and `array.length - 1`. Passing equal
indices does nothing. Out-of-range indices or a runtime value that is not
an array produce a warning and leave the value unchanged.

By default, the update marks the array field as touched and dirty, notifies
change listeners, and runs change validation.

#### Example

```ts
// items: ['first', 'second', 'third']
formApi.swapFieldValues('items', 0, 2)
// items: ['third', 'second', 'first']
```

#### Inherited from

[`FormApiArrayMethods`](FormApiArrayMethods.md).[`swapFieldValues`](FormApiArrayMethods.md#swapfieldvalues)

***

### validate

```ts
validate: ValidateFn<TFormData>;
```

Defined in: [FormApi/FormApi.public.ts:441](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/FormApi.public.ts#L441)

Runs the form validators enabled for `'change'` or `'blur'`.

Form validators can update both form and field errors. This method
skips field validators. Use `handleSubmit()` to run both field and
form validation for submission.

#### Param

**signal**

The event to use when selecting validators.

#### Returns

A flat array of issues and error maps from the validators
that ran. String errors become issue objects. Error maps retain
their field paths.

#### Overrides

[`ReadonlyFormApi`](ReadonlyFormApi.md).[`validate`](ReadonlyFormApi.md#validate)
