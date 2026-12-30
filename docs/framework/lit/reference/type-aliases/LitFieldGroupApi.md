---
id: LitFieldGroupApi
title: LitFieldGroupApi
---

```ts
type LitFieldGroupApi<TFieldData> = LitFieldMethods<TFieldData, ValidationIssue, unknown, ScopedErrorTypes, any> & LitSubscribeMethod<TFieldData> & FormApiFieldMethods<TFieldData> & FormApiArrayMethods<TFieldData> & object;
```

Defined in: [with-fields.ts:35](https://github.com/TanStack/form/blob/main/packages/lit-form/src/with-fields.ts#L35)

## Type Declaration

### store

```ts
store: ReadonlyAtom<TFieldData>;
```

## Type Parameters

### TFieldData

`TFieldData`
