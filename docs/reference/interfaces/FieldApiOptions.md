---
id: FieldApiOptions
title: FieldApiOptions
---

Defined in: [FieldApi/FieldApi.public.ts:516](https://github.com/TanStack/form/blob/main/packages/form-core/src/FieldApi/FieldApi.public.ts#L516)

Options for naming a field, validating its value, and responding to events.

## Type Parameters

### TFieldData

`TFieldData`

Library-managed. Do not specify explicitly.

### TFieldName

`TFieldName`

Library-managed. Do not specify explicitly.

### TFieldValue

`TFieldValue`

Library-managed. Do not specify explicitly.

### TFieldValidators

`TFieldValidators` *extends* [`FieldValidators`](../type-aliases/FieldValidators.md)\<`TFieldData`, `TFieldValue`, `TFormData`, `NoInfer`\<`TSubmitMeta`\>\>

Library-managed. Do not specify explicitly.

### TInheritedFieldError

`TInheritedFieldError`

Library-managed. Do not specify explicitly.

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

### errorBoundary?

```ts
optional errorBoundary?: boolean;
```

Defined in: [FieldApi/FieldApi.public.ts:557](https://github.com/TanStack/form/blob/main/packages/form-core/src/FieldApi/FieldApi.public.ts#L557)

Whether this field receives errors that form or form group validators
report for its subfields. The boundary closest to the error path wins.

#### Default

`false`

***

### errorVisibility?

```ts
optional errorVisibility?: ErrorVisibilityFn<TFormData>;
```

Defined in: [FieldApi/FieldApi.public.ts:549](https://github.com/TanStack/form/blob/main/packages/form-core/src/FieldApi/FieldApi.public.ts#L549)

Controls whether this field shows its errors. Return `true` to show all
of them or `false` to hide them all. Either way, `field.meta.original.errors`
contains the full list.

By default, it uses the form's policy. Without either, all errors are visible.

#### Example

```ts
errorVisibility: ({ fieldState }) => fieldState.meta.isTouched,
```

***

### listeners?

```ts
optional listeners?: FieldListeners<TFieldData, TFieldValue, NoInfer<FallbackToValidationIssue<
  | TInheritedFieldError
| ExtractValidatorSelfError<TFieldValidators, FieldValidators<any, any, any, any>>>>, TFormData, TFormError, NoInfer<TSubmitMeta>>;
```

Defined in: [FieldApi/FieldApi.public.ts:597](https://github.com/TanStack/form/blob/main/packages/form-core/src/FieldApi/FieldApi.public.ts#L597)

Callbacks that respond to field events. Return a promise for asynchronous
work so the library can track it. Validation and submission continue
without waiting for the promise.

Keep the number of entries fixed while the field is mounted.

#### Example

```ts
listeners: [
  {
    triggers: ['change'],
    triggerDebounceMs: 300,
    run: ({ value }) => saveDraft(value),
  },
],
```

***

### name

```ts
name: TFieldName;
```

Defined in: [FieldApi/FieldApi.public.ts:535](https://github.com/TanStack/form/blob/main/packages/form-core/src/FieldApi/FieldApi.public.ts#L535)

The field path, such as `users[0].name`. When configuring a field
through a form group, use a path relative to the group.

***

### validators?

```ts
optional validators?: TFieldValidators;
```

Defined in: [FieldApi/FieldApi.public.ts:577](https://github.com/TanStack/form/blob/main/packages/form-core/src/FieldApi/FieldApi.public.ts#L577)

Validators for this field's value. Each entry can run a function or a
Standard Schema. Keep the number of entries fixed while the field is mounted.

#### Example

```ts
validators: [
  {
    triggers: ['blur'],
    run: ({ value }) => {
      if (value.trim().length === 0) {
        return 'Name is required'
      }
    },
  },
],
```
