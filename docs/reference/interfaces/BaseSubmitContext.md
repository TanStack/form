---
id: BaseSubmitContext
title: BaseSubmitContext
---

Defined in: [FormApi/formSubmit.public.ts:87](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/formSubmit.public.ts#L87)

Provides the cancellation signal and error helpers for form and form group
`onSubmit` callbacks.

## Extends

- [`SchemaParsingContext`](SchemaParsingContext.md)\<`TFormData`, [`CreatedSubmitErrorMap`](../type-aliases/CreatedSubmitErrorMap.md)\<`TFormData`\>\>

## Extended by

- [`FormSubmitContext`](FormSubmitContext.md)
- [`FormGroupSubmitContext`](FormGroupSubmitContext.md)

## Type Parameters

### TFormData

`TFormData`

Library-managed. Do not specify explicitly.

### TSubmitMeta

`TSubmitMeta` = `undefined`

## Properties

### createErrorMap

```ts
createErrorMap: CreateSubmitErrorMapFn<TFormData>;
```

Defined in: [FormApi/formSubmit.public.ts:165](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/formSubmit.public.ts#L165)

Builds a mutable map of submission errors from optional initial errors.

- If you already have errors ready to return, use
  [createValidationError](#createvalidationerror).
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

***

### createValidationError

```ts
createValidationError: CreateValidationErrorFn<TFormData>;
```

Defined in: [FormApi/formSubmit.public.ts:135](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/formSubmit.public.ts#L135)

Wraps existing errors so `onSubmit` can return them as validation errors.
Calling this helper alone does not update validation state.

Accepts error messages, issue objects, arrays of errors, or an error map.
For a group, field paths in an error map are relative to the group.

- If you want to build or edit errors by field, use
  [createErrorMap](#createerrormap).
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

***

### meta

```ts
meta: TSubmitMeta;
```

Defined in: [FormApi/formSubmit.public.ts:92](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/formSubmit.public.ts#L92)

Metadata selected when this submission attempt started.

***

### parseWithSchema

```ts
parseWithSchema: ParseWithSchema<TFormData, CreatedSubmitErrorMap<TFormData>>;
```

Defined in: [validation/results/standardSchema.public.ts:138](https://github.com/TanStack/form/blob/main/packages/form-core/src/validation/results/standardSchema.public.ts#L138)

Parses the context value or a supplied replacement without changing form
values. Return the failure's `errors` to report them. Successful output
stays local unless a validator returns it with `createOutput`.
Throws for promise-like schema results; use `parseWithSchemaAsync` instead.

#### Inherited from

[`SchemaParsingContext`](SchemaParsingContext.md).[`parseWithSchema`](SchemaParsingContext.md#parsewithschema)

***

### parseWithSchemaAsync

```ts
parseWithSchemaAsync: ParseWithSchemaAsync<TFormData, CreatedSubmitErrorMap<TFormData>>;
```

Defined in: [validation/results/standardSchema.public.ts:140](https://github.com/TanStack/form/blob/main/packages/form-core/src/validation/results/standardSchema.public.ts#L140)

Parses with synchronous or asynchronous schemas and always returns a promise.

#### Inherited from

[`SchemaParsingContext`](SchemaParsingContext.md).[`parseWithSchemaAsync`](SchemaParsingContext.md#parsewithschemaasync)

***

### signal

```ts
signal: AbortSignal;
```

Defined in: [FormApi/formSubmit.public.ts:107](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/formSubmit.public.ts#L107)

Signals when this submission attempt is invalidated.

- A newer submission of the same form or group aborts the signal.
- A reset or unmount also aborts it.
- Field edits during a submission do not abort the signal.
- The same signal is passed to this attempt's `onSubmitInvalid`, if it runs.

#### Remarks

**Important:** Aborting prevents submission results from updating form or
group state. Callbacks already started are still awaited, and their
exceptions retain normal handling. Use the signal to stop external work
that supports cancellation.
