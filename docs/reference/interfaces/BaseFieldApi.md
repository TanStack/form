---
id: BaseFieldApi
title: BaseFieldApi
---

Defined in: [FieldApi/FieldApi.public.ts:291](https://github.com/TanStack/form/blob/main/packages/form-core/src/FieldApi/FieldApi.public.ts#L291)

A field you can read, blur, or reset to its default value.

You cannot assign a new value through this API.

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

### errors

```ts
readonly errors: FieldErrors<TFieldError>;
```

Defined in: [FieldApi/FieldApi.public.ts:326](https://github.com/TanStack/form/blob/main/packages/form-core/src/FieldApi/FieldApi.public.ts#L326)

All errors on this field, or an empty array when `errorVisibility`
hides them. This is the same as `meta.errors`.

Use `meta.original.errors` to read the field's errors regardless of `errorVisibility`.

***

### form

```ts
readonly form: TForm;
```

Defined in: [FieldApi/FieldApi.public.ts:293](https://github.com/TanStack/form/blob/main/packages/form-core/src/FieldApi/FieldApi.public.ts#L293)

The form that owns this field.

***

### handleBlur

```ts
handleBlur: () => void;
```

Defined in: [FieldApi/FieldApi.public.ts:332](https://github.com/TanStack/form/blob/main/packages/form-core/src/FieldApi/FieldApi.public.ts#L332)

Marks the field as touched and blurred.
Runs listeners and validators configured for blur.

#### Returns

`void`

***

### meta

```ts
readonly meta: FieldMeta<TFieldError>;
```

Defined in: [FieldApi/FieldApi.public.ts:318](https://github.com/TanStack/form/blob/main/packages/form-core/src/FieldApi/FieldApi.public.ts#L318)

Interaction state and validation results for this field and its subfields.

***

### name

```ts
readonly name: string;
```

Defined in: [FieldApi/FieldApi.public.ts:302](https://github.com/TanStack/form/blob/main/packages/form-core/src/FieldApi/FieldApi.public.ts#L302)

The full path to this field in the form, such as `users[0].name`.

#### Remarks

**Important:** The path includes the form group prefix. A field named
`name` in the `guestDetails` group has the path `guestDetails.name`.

***

### reset

```ts
reset: (options?) => void;
```

Defined in: [FieldApi/FieldApi.public.ts:346](https://github.com/TanStack/form/blob/main/packages/form-core/src/FieldApi/FieldApi.public.ts#L346)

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

### store

```ts
readonly store: ReadonlyAtom<FieldState<TRead, TFieldError>>;
```

Defined in: [FieldApi/FieldApi.public.ts:313](https://github.com/TanStack/form/blob/main/packages/form-core/src/FieldApi/FieldApi.public.ts#L313)

A read-only [TanStack Store](https://tanstack.com/store/latest/docs/overview)
containing the field's current value and metadata.

Use this store to subscribe to changes in the field's state.

***

### value

```ts
readonly value: TRead;
```

Defined in: [FieldApi/FieldApi.public.ts:305](https://github.com/TanStack/form/blob/main/packages/form-core/src/FieldApi/FieldApi.public.ts#L305)

The current value at this field's path.
