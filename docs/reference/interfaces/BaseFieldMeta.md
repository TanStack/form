---
id: BaseFieldMeta
title: BaseFieldMeta
---

Defined in: [FieldApi/FieldApi.public.ts:16](https://github.com/TanStack/form/blob/main/packages/form-core/src/FieldApi/FieldApi.public.ts#L16)

Interaction and validation flags for a field.

## Extended by

- [`FieldMeta`](FieldMeta.md)

## Properties

### isBlurred

```ts
isBlurred: boolean;
```

Defined in: [FieldApi/FieldApi.public.ts:42](https://github.com/TanStack/form/blob/main/packages/form-core/src/FieldApi/FieldApi.public.ts#L42)

Whether this field has been marked as blurred.

Blurring a subfield also marks its parent fields as blurred.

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

***

### isValidating

```ts
isValidating: boolean;
```

Defined in: [FieldApi/FieldApi.public.ts:47](https://github.com/TanStack/form/blob/main/packages/form-core/src/FieldApi/FieldApi.public.ts#L47)

Whether validation is in progress for this field or any of its subfields.
