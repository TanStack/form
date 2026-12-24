---
id: FieldGroupFieldComponentsOf
title: FieldGroupFieldComponentsOf
---

```ts
type FieldGroupFieldComponentsOf<TGroup> = TGroup extends SvelteFieldGroup<any, infer TFieldComponents> ? TFieldComponents : never;
```

Defined in: [packages/svelte-form/src/FieldGroup/withFields.public.ts:36](https://github.com/TanStack/form/blob/main/packages/svelte-form/src/FieldGroup/withFields.public.ts#L36)

## Type Parameters

### TGroup

`TGroup`
