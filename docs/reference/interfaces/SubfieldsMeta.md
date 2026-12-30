---
id: SubfieldsMeta
title: SubfieldsMeta
---

Defined in: [FieldApi/FieldApi.public.ts:53](https://github.com/TanStack/form/blob/main/packages/form-core/src/FieldApi/FieldApi.public.ts#L53)

Interaction and validation flags for all subfields, excluding the field itself.

## Properties

### isAnyInvalid

```ts
isAnyInvalid: boolean;
```

Defined in: [FieldApi/FieldApi.public.ts:66](https://github.com/TanStack/form/blob/main/packages/form-core/src/FieldApi/FieldApi.public.ts#L66)

Whether any subfield has errors, regardless of `errorVisibility`.

Opposite of `isEveryValid`.

***

### isEveryPristine

```ts
isEveryPristine: boolean;
```

Defined in: [FieldApi/FieldApi.public.ts:73](https://github.com/TanStack/form/blob/main/packages/form-core/src/FieldApi/FieldApi.public.ts#L73)

Whether all subfields are pristine.

Opposite of `isSomeDirty`.

***

### isEveryValid

```ts
isEveryValid: boolean;
```

Defined in: [FieldApi/FieldApi.public.ts:59](https://github.com/TanStack/form/blob/main/packages/form-core/src/FieldApi/FieldApi.public.ts#L59)

Whether all subfields are free of errors, regardless of `errorVisibility`.

Opposite of `isAnyInvalid`.

***

### isSomeDirty

```ts
isSomeDirty: boolean;
```

Defined in: [FieldApi/FieldApi.public.ts:80](https://github.com/TanStack/form/blob/main/packages/form-core/src/FieldApi/FieldApi.public.ts#L80)

Whether any subfield is dirty.

Opposite of `isEveryPristine`.

***

### isSomeTouched

```ts
isSomeTouched: boolean;
```

Defined in: [FieldApi/FieldApi.public.ts:83](https://github.com/TanStack/form/blob/main/packages/form-core/src/FieldApi/FieldApi.public.ts#L83)

Whether any subfield has been touched directly.

***

### isSomeValidating

```ts
isSomeValidating: boolean;
```

Defined in: [FieldApi/FieldApi.public.ts:86](https://github.com/TanStack/form/blob/main/packages/form-core/src/FieldApi/FieldApi.public.ts#L86)

Whether validation is in progress for any subfield.
