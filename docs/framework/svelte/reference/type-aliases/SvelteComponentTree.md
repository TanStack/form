---
id: SvelteComponentTree
title: SvelteComponentTree
---

```ts
type SvelteComponentTree = object;
```

Defined in: [packages/svelte-form/src/AppForm/componentMap.public.ts:16](https://github.com/TanStack/form/blob/main/packages/svelte-form/src/AppForm/componentMap.public.ts#L16)

A type helper for grouping field components by name. You can nest groups
to expose a component as `field.inputs.TextField`, for example.

## Index Signature

```ts
[name: string]: 
  | Component<any, {
}, string>
  | SvelteComponentTree
```

A component or a group of components under this name.

## Example

```ts
const fields = {
  inputs: {
    TextField,
  },
} satisfies SvelteComponentTree
```
