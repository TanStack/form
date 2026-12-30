---
id: OriginalFieldMeta
title: OriginalFieldMeta
---

Defined in: [FieldApi/FieldApi.public.ts:94](https://github.com/TanStack/form/blob/main/packages/form-core/src/FieldApi/FieldApi.public.ts#L94)

Field errors and validity before applying `errorVisibility`.

## Type Parameters

### TFieldError

`TFieldError`

Library-managed. Do not specify explicitly.

## Properties

### errors

```ts
errors: FieldErrors<TFieldError>;
```

Defined in: [FieldApi/FieldApi.public.ts:96](https://github.com/TanStack/form/blob/main/packages/form-core/src/FieldApi/FieldApi.public.ts#L96)

All errors on this field before applying `errorVisibility`.

***

### isInvalid

```ts
isInvalid: boolean;
```

Defined in: [FieldApi/FieldApi.public.ts:111](https://github.com/TanStack/form/blob/main/packages/form-core/src/FieldApi/FieldApi.public.ts#L111)

Whether this field or any subfield has errors, regardless of `errorVisibility`.

Opposite of `isValid`.

***

### isValid

```ts
isValid: boolean;
```

Defined in: [FieldApi/FieldApi.public.ts:104](https://github.com/TanStack/form/blob/main/packages/form-core/src/FieldApi/FieldApi.public.ts#L104)

Whether this field and all its subfields are free of errors,
regardless of `errorVisibility`.

Opposite of `isInvalid`.
