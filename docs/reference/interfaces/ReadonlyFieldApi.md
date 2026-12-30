---
id: ReadonlyFieldApi
title: ReadonlyFieldApi
---

Defined in: [FieldApi/FieldApi.public.ts:292](https://github.com/TanStack/form/blob/main/packages/form-core/src/FieldApi/FieldApi.public.ts#L292)

A field you can read, blur, or reset to its default value.

You cannot assign a new value through this API.

## Extended by

- [`MutableFieldApi`](MutableFieldApi.md)

## Type Parameters

### TRead

`TRead`

Library-managed. Do not specify explicitly.

### TFieldError

`TFieldError`

Library-managed. Do not specify explicitly.

### TForm

`TForm`

Library-managed. Do not specify explicitly.

## Properties

### atom

```ts
readonly atom: ReadonlyAtom<FieldState<TRead, TFieldError>>;
```

Defined in: [FieldApi/FieldApi.public.ts:314](https://github.com/TanStack/form/blob/main/packages/form-core/src/FieldApi/FieldApi.public.ts#L314)

A read-only [TanStack Store](https://tanstack.com/store/latest/docs/overview)
atom containing the field's current value and metadata.

Use this atom to subscribe to changes in the field's state.

***

### errors

```ts
readonly errors: FieldErrors<TFieldError>;
```

Defined in: [FieldApi/FieldApi.public.ts:327](https://github.com/TanStack/form/blob/main/packages/form-core/src/FieldApi/FieldApi.public.ts#L327)

All errors on this field, or an empty array when `errorVisibility`
hides them. This is the same as `meta.errors`.

Use `meta.original.errors` to read the field's errors regardless of `errorVisibility`.

***

### form

```ts
readonly form: TForm;
```

Defined in: [FieldApi/FieldApi.public.ts:294](https://github.com/TanStack/form/blob/main/packages/form-core/src/FieldApi/FieldApi.public.ts#L294)

The form that owns this field.

***

### handleBlur

```ts
handleBlur: () => void;
```

Defined in: [FieldApi/FieldApi.public.ts:333](https://github.com/TanStack/form/blob/main/packages/form-core/src/FieldApi/FieldApi.public.ts#L333)

Marks the field as touched and blurred.
Runs listeners and validators configured for blur.

#### Returns

`void`

***

### meta

```ts
readonly meta: FieldMeta<TFieldError>;
```

Defined in: [FieldApi/FieldApi.public.ts:319](https://github.com/TanStack/form/blob/main/packages/form-core/src/FieldApi/FieldApi.public.ts#L319)

Interaction state and validation results for this field and its subfields.

***

### name

```ts
readonly name: string;
```

Defined in: [FieldApi/FieldApi.public.ts:303](https://github.com/TanStack/form/blob/main/packages/form-core/src/FieldApi/FieldApi.public.ts#L303)

The full path to this field in the form, such as `users[0].name`.

#### Remarks

**Important:** The path includes the form group prefix. A field named
`name` in the `guestDetails` group has the path `guestDetails.name`.

***

### reset

```ts
reset: (options?) => void;
```

Defined in: [FieldApi/FieldApi.public.ts:347](https://github.com/TanStack/form/blob/main/packages/form-core/src/FieldApi/FieldApi.public.ts#L347)

Restores the default value and resets interaction state for this field
and its subfields. Cancels pending validation and notifies reset listeners.

Pass `{ keepErrors: true }` to keep errors on this field. Subfield errors
always clear.

#### Parameters

##### options?

[`ResetFieldOptions`](ResetFieldOptions.md)

#### Returns

`void`

#### Remarks

**Important:** Resetting a field preserves the form's dirty history.
After a submission attempt, `isTouched` stays true even when the reset
clears `isSelfTouched`.

***

### value

```ts
readonly value: TRead;
```

Defined in: [FieldApi/FieldApi.public.ts:306](https://github.com/TanStack/form/blob/main/packages/form-core/src/FieldApi/FieldApi.public.ts#L306)

The current value at this field's path.
