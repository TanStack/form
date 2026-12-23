---
id: FieldGroupDefinition
title: FieldGroupDefinition
---

Defined in: [packages/svelte-form/src/FieldGroup/withFields.public.ts:80](https://github.com/TanStack/form/blob/main/packages/svelte-form/src/FieldGroup/withFields.public.ts#L80)

## Type Parameters

### TFields

`TFields` *extends* `FieldGroupFields`

### TComponents

`TComponents` *extends* [`SvelteComponentTree`](../type-aliases/SvelteComponentTree.md)

## Properties

### bindComponent

```ts
bindComponent: FieldGroupWithFieldsFn<SvelteFieldGroup<TFields, TComponents>>;
```

Defined in: [packages/svelte-form/src/FieldGroup/withFields.public.ts:87](https://github.com/TanStack/form/blob/main/packages/svelte-form/src/FieldGroup/withFields.public.ts#L87)

Binds a component's virtual field API to concrete paths in a form.

***

### fields

```ts
fields: SvelteFieldGroup<TFields, TComponents>;
```

Defined in: [packages/svelte-form/src/FieldGroup/withFields.public.ts:85](https://github.com/TanStack/form/blob/main/packages/svelte-form/src/FieldGroup/withFields.public.ts#L85)

The virtual field-group API injected into the bound component.
