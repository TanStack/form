---
id: FieldGroupFieldBindingsOf
title: FieldGroupFieldBindingsOf
---

```ts
type FieldGroupFieldBindingsOf<TGroup, TData> = FieldGroupFieldsOf<TGroup> extends FieldGroupFields ? FieldGroupFieldBindings<FieldGroupFieldsOf<TGroup>, TData> : never;
```

Defined in: [packages/svelte-form/src/FieldGroup/withFields.public.ts:45](https://github.com/TanStack/form/blob/main/packages/svelte-form/src/FieldGroup/withFields.public.ts#L45)

## Type Parameters

### TGroup

`TGroup`

### TData

`TData`
