---
id: FieldMeta
title: FieldMeta
---

Defined in: [FieldApi/FieldApi.public.ts:122](https://github.com/TanStack/form/blob/main/packages/form-core/src/FieldApi/FieldApi.public.ts#L122)

Interaction state, validation results, and default value status for a field.

## Extends

- [`BaseFieldMeta`](BaseFieldMeta.md)

## Type Parameters

### TFieldError

`TFieldError`

Library-managed. Do not specify explicitly.

## Properties

### errors

```ts
errors: FieldErrors<TFieldError>;
```

Defined in: [FieldApi/FieldApi.public.ts:185](https://github.com/TanStack/form/blob/main/packages/form-core/src/FieldApi/FieldApi.public.ts#L185)

All errors on this field, or an empty array when `errorVisibility`
hides them. Use `original.errors` to read them at any time.

***

### isBlurred

```ts
isBlurred: boolean;
```

Defined in: [FieldApi/FieldApi.public.ts:42](https://github.com/TanStack/form/blob/main/packages/form-core/src/FieldApi/FieldApi.public.ts#L42)

Whether this field has been marked as blurred.

Blurring a subfield also marks its parent fields as blurred.

#### Inherited from

[`BaseFieldMeta`](BaseFieldMeta.md).[`isBlurred`](BaseFieldMeta.md#isblurred)

***

### isDefaultValue

```ts
isDefaultValue: boolean;
```

Defined in: [FieldApi/FieldApi.public.ts:136](https://github.com/TanStack/form/blob/main/packages/form-core/src/FieldApi/FieldApi.public.ts#L136)

Whether the current value matches the default at this field's path.

Objects and arrays are compared by value. A dirty field can still
match its default.

***

### isDirty

```ts
isDirty: boolean;
```

Defined in: [FieldApi/FieldApi.public.ts:35](https://github.com/TanStack/form/blob/main/packages/form-core/src/FieldApi/FieldApi.public.ts#L35)

Whether this field or any of its subfields has been marked dirty.

Changing a value marks the field dirty by default. Returning to the
default value does not clear this flag. Use `isDefaultValue` to check
whether the current value matches the default.

Opposite of `isPristine`.

#### Inherited from

[`BaseFieldMeta`](BaseFieldMeta.md).[`isDirty`](BaseFieldMeta.md#isdirty)

***

### isInvalid

```ts
isInvalid: boolean;
```

Defined in: [FieldApi/FieldApi.public.ts:157](https://github.com/TanStack/form/blob/main/packages/form-core/src/FieldApi/FieldApi.public.ts#L157)

Whether this field shows errors or any subfield has errors.
Subfield errors count even when the subfield hides them.

Opposite of `isValid`.

***

### isPristine

```ts
isPristine: boolean;
```

Defined in: [FieldApi/FieldApi.public.ts:128](https://github.com/TanStack/form/blob/main/packages/form-core/src/FieldApi/FieldApi.public.ts#L128)

Whether this field and all its subfields are still pristine.

Opposite of `isDirty`.

***

### isSelfDirty

```ts
isSelfDirty: boolean;
```

Defined in: [FieldApi/FieldApi.public.ts:149](https://github.com/TanStack/form/blob/main/packages/form-core/src/FieldApi/FieldApi.public.ts#L149)

Whether this field itself has been marked dirty, regardless of its subfields.

***

### isSelfTouched

```ts
isSelfTouched: boolean;
```

Defined in: [FieldApi/FieldApi.public.ts:144](https://github.com/TanStack/form/blob/main/packages/form-core/src/FieldApi/FieldApi.public.ts#L144)

Whether this field has been touched directly.

Touching a subfield or attempting to submit the form or group can
make `isTouched` true while this flag stays false.

***

### isSelfValid

```ts
isSelfValid: boolean;
```

Defined in: [FieldApi/FieldApi.public.ts:163](https://github.com/TanStack/form/blob/main/packages/form-core/src/FieldApi/FieldApi.public.ts#L163)

Whether this field's `errors` array is empty, regardless of its subfields.
This is also true when `errorVisibility` hides the field's errors.

***

### isSelfValidating

```ts
isSelfValidating: boolean;
```

Defined in: [FieldApi/FieldApi.public.ts:166](https://github.com/TanStack/form/blob/main/packages/form-core/src/FieldApi/FieldApi.public.ts#L166)

Whether validation is in progress for this field itself.

***

### isTouched

```ts
isTouched: boolean;
```

Defined in: [FieldApi/FieldApi.public.ts:24](https://github.com/TanStack/form/blob/main/packages/form-core/src/FieldApi/FieldApi.public.ts#L24)

Whether this field or any of its subfields has been touched.

A submission attempt touches all fields. For a form group submission,
this applies to all fields in the group. Changing or blurring a field
also touches it by default.

#### Inherited from

[`BaseFieldMeta`](BaseFieldMeta.md).[`isTouched`](BaseFieldMeta.md#istouched)

***

### isValid

```ts
isValid: boolean;
```

Defined in: [FieldApi/FieldApi.public.ts:176](https://github.com/TanStack/form/blob/main/packages/form-core/src/FieldApi/FieldApi.public.ts#L176)

Whether this field's `errors` array is empty and all subfields are free of errors.

Only this field's `errorVisibility` affects this flag. Use `original.isValid`
to check validity regardless of error visibility.

Opposite of `isInvalid`.

***

### isValidating

```ts
isValidating: boolean;
```

Defined in: [FieldApi/FieldApi.public.ts:47](https://github.com/TanStack/form/blob/main/packages/form-core/src/FieldApi/FieldApi.public.ts#L47)

Whether validation is in progress for this field or any of its subfields.

#### Inherited from

[`BaseFieldMeta`](BaseFieldMeta.md).[`isValidating`](BaseFieldMeta.md#isvalidating)

***

### original

```ts
original: OriginalFieldMeta<TFieldError>;
```

Defined in: [FieldApi/FieldApi.public.ts:190](https://github.com/TanStack/form/blob/main/packages/form-core/src/FieldApi/FieldApi.public.ts#L190)

Errors and validity before applying this field's `errorVisibility` policy.

***

### subfields

```ts
subfields: SubfieldsMeta;
```

Defined in: [FieldApi/FieldApi.public.ts:179](https://github.com/TanStack/form/blob/main/packages/form-core/src/FieldApi/FieldApi.public.ts#L179)

Interaction and validation flags for all fields below this one.
