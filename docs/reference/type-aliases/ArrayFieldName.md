---
id: ArrayFieldName
title: ArrayFieldName
---

```ts
type ArrayFieldName<TFormData> = DeepKeysWhereValueIncludes<TFormData, ReadonlyArray<any>>;
```

Defined in: [FormApi/FormApiArrayMethods.types.public.ts:17](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/FormApiArrayMethods.types.public.ts#L17)

Field paths whose value type includes a mutable or readonly array.

A path is included when at least one member of a union is an array, including
when the value can also be `null` or `undefined`. Fields typed as `any` or
`unknown` are also included.

## Type Parameters

### TFormData

`TFormData`

Library-managed. Do not specify explicitly.
