---
id: FormGroupSubmitContext
title: FormGroupSubmitContext
---

Defined in: [FormGroupApi/FormGroupApi.public.ts:40](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormGroupApi/FormGroupApi.public.ts#L40)

Gives the group's `onSubmit` callback its submitted values, validator outputs,
form and group APIs, and error helpers after group submission validation succeeds.

- Error helpers target this group.
- Field paths in error maps and Standard Schema issues are relative to the group.

## Extends

- [`BaseSubmitContext`](BaseSubmitContext.md)\<`TGroupValue`, `TSubmitMeta`\>

## Type Parameters

### TFormData

`TFormData`

Library-managed. Do not specify explicitly.

### TGroupValue

`TGroupValue`

Library-managed. Do not specify explicitly.

### TOutputs

`TOutputs`

Library-managed. Do not specify explicitly.

### TGroupError

`TGroupError` *extends* [`ScopedErrorTypes`](ScopedErrorTypes.md)

Library-managed. Do not specify explicitly.

### TFormError

`TFormError` *extends* [`ScopedErrorTypes`](ScopedErrorTypes.md)

Library-managed. Do not specify explicitly.

### TSubmitMeta

`TSubmitMeta` = `undefined`

## Properties

### createErrorMap

```ts
createErrorMap: CreateSubmitErrorMapFn<TGroupValue>;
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

[`BaseSubmitContext`](BaseSubmitContext.md).[`createErrorMap`](BaseSubmitContext.md#createerrormap)

***

### createValidationError

```ts
createValidationError: CreateValidationErrorFn<TGroupValue>;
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

[`BaseSubmitContext`](BaseSubmitContext.md).[`createValidationError`](BaseSubmitContext.md#createvalidationerror)

***

### formApi

```ts
formApi: FormApi<TFormData, TFormError, TSubmitMeta>;
```

Defined in: [FormGroupApi/FormGroupApi.public.ts:63](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormGroupApi/FormGroupApi.public.ts#L63)

The form containing this group.

#### Remarks

**Important:** A user may edit fields during submission. `value` may differ
from the group values in `formApi.state.values`.

***

### groupApi

```ts
groupApi: FormGroupApi<TGroupValue, TGroupError, FormApi<TFormData, TFormError, TSubmitMeta>>;
```

Defined in: [FormGroupApi/FormGroupApi.public.ts:71](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormGroupApi/FormGroupApi.public.ts#L71)

The group handling this submission.

#### Remarks

**Important:** A user may edit fields during submission. `value` and `groupApi.value` may not
be equal.

***

### meta

```ts
meta: TSubmitMeta;
```

Defined in: [FormApi/formSubmit.public.ts:189](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/formSubmit.public.ts#L189)

The metadata passed to `handleSubmit` for this submission.

If you omit the argument or pass `undefined`, both forms and groups
use the form's `onSubmitMeta` value at the start of the submission.

#### Inherited from

[`BaseSubmitContext`](BaseSubmitContext.md).[`meta`](BaseSubmitContext.md#meta)

***

### parseWithSchema

```ts
parseWithSchema: ParseWithSchema<TGroupValue, CreatedSubmitErrorMap<TGroupValue>>;
```

Defined in: [validation/results/standardSchema.public.ts:138](https://github.com/TanStack/form/blob/main/packages/form-core/src/validation/results/standardSchema.public.ts#L138)

Parses the context value or a supplied replacement without changing form
values. Return the failure's `errors` to report them. Successful output
stays local unless a validator returns it with `createOutput`.
Throws for promise-like schema results; use `parseWithSchemaAsync` instead.

#### Inherited from

[`BaseSubmitContext`](BaseSubmitContext.md).[`parseWithSchema`](BaseSubmitContext.md#parsewithschema)

***

### parseWithSchemaAsync

```ts
parseWithSchemaAsync: ParseWithSchemaAsync<TGroupValue, CreatedSubmitErrorMap<TGroupValue>>;
```

Defined in: [validation/results/standardSchema.public.ts:140](https://github.com/TanStack/form/blob/main/packages/form-core/src/validation/results/standardSchema.public.ts#L140)

Parses with synchronous or asynchronous schemas and always returns a promise.

#### Inherited from

[`BaseSubmitContext`](BaseSubmitContext.md).[`parseWithSchemaAsync`](BaseSubmitContext.md#parsewithschemaasync)

***

### reset

```ts
reset: SubmitResetFn<TGroupValue>;
```

Defined in: [FormApi/formSubmit.public.ts:182](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/formSubmit.public.ts#L182)

Resets the submitting form or group and keeps the submission outcome by default.
Optionally pass new default values as the first argument.

#### Remarks

**Important:** `reset` has no effect once the form or group unmounts, resets,
or starts another submission.

#### Example

```ts
// Restore the defaults and reset the attempt count to zero.
reset()

// Replace both the current values and the defaults.
reset({ name: 'Ada' })

// Change the current values but keep the original defaults.
reset({ name: 'Ada' }, { keepDefaultValues: true })

// Restore the defaults and keep the attempt count.
reset(undefined, { keepSubmissionAttempts: true })

// Clear the outcome and abort the running callback's signal.
reset(undefined, { discardSubmission: true })
```

#### Inherited from

[`BaseSubmitContext`](BaseSubmitContext.md).[`reset`](BaseSubmitContext.md#reset)

***

### signal

```ts
signal: AbortSignal;
```

Defined in: [FormApi/formSubmit.public.ts:206](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/formSubmit.public.ts#L206)

An abort signal you can pass to cancellable work such as `fetch`.
If `onSubmitInvalid` runs for this submission, it receives the same signal.

While submission is in progress, the signal aborts if the same form or
group unmounts or starts another submission. Field edits leave it active.

The callback's `reset` helper aborts the signal only if you set
`discardSubmission: true`. Calling `form.reset()` or `group.reset()` aborts
it unless you set `keepSubmission: true`.

#### Remarks

**Important:** After the signal aborts, the form or group ignores this
submission's results when updating its state. `handleSubmit()` still waits
for running callbacks and handles their exceptions as usual.

#### Inherited from

[`BaseSubmitContext`](BaseSubmitContext.md).[`signal`](BaseSubmitContext.md#signal)

***

### validatorOutputs

```ts
validatorOutputs: TOutputs;
```

Defined in: [FormGroupApi/FormGroupApi.public.ts:103](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormGroupApi/FormGroupApi.public.ts#L103)

Outputs from this submission's group validators, in validators array order.

- Standard Schemas provide their parsed output data automatically.
- Callback validators provide the payload returned with `createOutput`.
- Skipped validators contribute `undefined`.
- Outputs from earlier change, blur, or mount validation are not reused.

#### Example

```ts
{
  // ...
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
}
```

***

### value

```ts
value: TGroupValue;
```

Defined in: [FormGroupApi/FormGroupApi.public.ts:55](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormGroupApi/FormGroupApi.public.ts#L55)

The group values captured when this submission started, without schema
transformations applied.

Field edits made while submission is pending do not replace these values.
Read transformed group validator results from `validatorOutputs`.
