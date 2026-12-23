---
id: ServerSubmitContext
title: ServerSubmitContext
---

Defined in: [FormApi/formServerState.public.ts:51](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/formServerState.public.ts#L51)

The submitted values, validator outputs, and helpers that `onSubmit`
receives after server validation succeeds.

## Extends

- [`BaseFormSubmitContext`](BaseFormSubmitContext.md)\<`TValues`, `ServerValidatorOutputs`\<`TValidators`\>\>

## Type Parameters

### TValues

`TValues`

Library-managed. Do not specify explicitly.

### TValidators

`TValidators`

Library-managed. Do not specify explicitly.

## Properties

### createErrorMap

```ts
createErrorMap: CreateSubmitErrorMapFn<TValues>;
```

Defined in: [FormApi/formSubmit.public.ts:142](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/formSubmit.public.ts#L142)

Builds a mutable map of submission errors from optional initial errors.

- If you already have errors ready to return, use
  [createValidationError](BaseSubmitContext.md#createvalidationerror).
- To parse a Standard Schema, use
  [parseWithSchema](SchemaParsingContext.md#parsewithschema) or
  [parseWithSchemaAsync](SchemaParsingContext.md#parsewithschemaasync)
  and return the result's `errors` on failure.
- Add errors with `addFormError` and `addFieldError`.
- Return the map from `onSubmit` to report its errors.
- The `form` entry targets the submitting form or group.
- Field paths are relative to the submitting form or group.
- An empty map indicates success.

#### Example

```ts
formOptions({
  defaultValues: { name: '' },
  onSubmit: async ({ value, createErrorMap }) => {
    const errors = createErrorMap()
    if (await nameIsTaken(value.name)) {
      errors.addFieldError('name', 'Name is already taken')
    }
    return errors
  },
})
```

#### Inherited from

[`BaseFormSubmitContext`](BaseFormSubmitContext.md).[`createErrorMap`](BaseFormSubmitContext.md#createerrormap)

***

### createOutput

```ts
createOutput: CreateOutputFn;
```

Defined in: [FormApi/formServerState.public.ts:107](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/formServerState.public.ts#L107)

Wraps the data to include in a successful server submission.

Return `createOutput(data)` from `onSubmit`. The caller can then read
`result.data` after checking `result.success`.

#### Remarks

**Important:** If you send the submission result to the browser, make
sure the data is safe to expose.

#### Example

```ts
createServerSubmit(options, {
  onSubmit: async ({ value, createOutput }) => {
    const account = await saveAccount(value)
    return createOutput({ id: account.id })
  },
})
```

***

### createValidationError

```ts
createValidationError: CreateValidationErrorFn<TValues>;
```

Defined in: [FormApi/formSubmit.public.ts:112](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/formSubmit.public.ts#L112)

Wraps existing errors so `onSubmit` can return them as validation errors.
Calling this helper alone does not update validation state.

Accepts error messages, issue objects, arrays of errors, or an error map.
For a group, field paths in an error map are relative to the group.

- If you want to build or edit errors by field, use
  [createErrorMap](BaseSubmitContext.md#createerrormap).
- To parse a Standard Schema, use
  [parseWithSchema](SchemaParsingContext.md#parsewithschema) or
  [parseWithSchemaAsync](SchemaParsingContext.md#parsewithschemaasync)
  and return the result's `errors` on failure.

#### Example

```ts
formOptions({
  defaultValues: { name: '' },
  onSubmit: async ({ value, createValidationError }) => {
    if (await nameIsTaken(value.name)) {
      return createValidationError('Name is already taken')
    }
    await saveProfile(value)
  },
})
```

#### Inherited from

[`BaseFormSubmitContext`](BaseFormSubmitContext.md).[`createValidationError`](BaseFormSubmitContext.md#createvalidationerror)

***

### parseWithSchema

```ts
parseWithSchema: ParseWithSchema<TValues, CreatedSubmitErrorMap<TValues>>;
```

Defined in: [validation/results/standardSchema.public.ts:138](https://github.com/TanStack/form/blob/main/packages/form-core/src/validation/results/standardSchema.public.ts#L138)

Parses the context value or a supplied replacement without changing form
values. Return the failure's `errors` to report them. Successful output
stays local unless a validator returns it with `createOutput`.
Throws for promise-like schema results; use `parseWithSchemaAsync` instead.

#### Inherited from

[`BaseFormSubmitContext`](BaseFormSubmitContext.md).[`parseWithSchema`](BaseFormSubmitContext.md#parsewithschema)

***

### parseWithSchemaAsync

```ts
parseWithSchemaAsync: ParseWithSchemaAsync<TValues, CreatedSubmitErrorMap<TValues>>;
```

Defined in: [validation/results/standardSchema.public.ts:140](https://github.com/TanStack/form/blob/main/packages/form-core/src/validation/results/standardSchema.public.ts#L140)

Parses with synchronous or asynchronous schemas and always returns a promise.

#### Inherited from

[`BaseFormSubmitContext`](BaseFormSubmitContext.md).[`parseWithSchemaAsync`](BaseFormSubmitContext.md#parsewithschemaasync)

***

### reset

```ts
reset: SubmitResetFn<TValues>;
```

Defined in: [FormApi/formServerState.public.ts:86](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/formServerState.public.ts#L86)

Requests a reset when the form applies the server result.

Call `reset()` to restore the current defaults. Pass a complete set of
values to replace both the current values and the defaults. To change
only the current values, set `keepDefaultValues: true`.

By default, the form keeps the submission outcome and clears the attempt
count. Set `keepSubmissionAttempts: true` to keep the count. Set
`discardSubmission: true` to clear the outcome and ignore further calls
to `reset` for this submission.

#### Remarks

**Important:** The server skips `getValuesToRestore` when you call
`reset`. Pass only values that are safe to send to the browser.

#### Example

```ts
const options = formOptions({
  defaultValues: { displayName: '', bio: '' },
})

const submit = createServerSubmit(options, {
  onSubmit: async ({ value, reset }) => {
    const profile = await saveProfile(value)
    // Use the saved profile as the form's new defaults.
    reset(profile)
  },
})
```

***

### validatorOutputs

```ts
validatorOutputs: ServerValidatorOutputs;
```

Defined in: [FormApi/formSubmit.public.ts:249](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/formSubmit.public.ts#L249)

Outputs from this submission's form validators, in validators array order.

- Standard Schemas provide their parsed output data automatically.
- Callback validators provide the payload returned with `createOutput`.
- Skipped validators contribute `undefined`.
- Outputs from earlier change, blur, or mount validation are not reused.

#### Example

```ts
formOptions({
  defaultValues: { name: '' },
  validators: [
    {
      triggers: [],
      run: ({ createOutput, value }) =>
        createOutput({ displayName: value.name.trim() }),
    },
    { triggers: [], run: mySchema },
  ],
  onSubmit: async ({ validatorOutputs }) => {
    const [customData, schemaOutput] = validatorOutputs
    await saveProfile(customData.displayName, schemaOutput)
  },
})
```

#### Inherited from

[`BaseFormSubmitContext`](BaseFormSubmitContext.md).[`validatorOutputs`](BaseFormSubmitContext.md#validatoroutputs)

***

### value

```ts
value: TValues;
```

Defined in: [FormApi/formSubmit.public.ts:221](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/formSubmit.public.ts#L221)

The form values captured when this submission started, without schema
transformations applied.

Field edits made while submission is pending do not replace these values.
Read transformed validator results from `validatorOutputs`.

#### Inherited from

[`BaseFormSubmitContext`](BaseFormSubmitContext.md).[`value`](BaseFormSubmitContext.md#value)
