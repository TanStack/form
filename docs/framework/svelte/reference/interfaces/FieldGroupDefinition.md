---
id: FieldGroupDefinition
title: FieldGroupDefinition
---

Defined in: [packages/svelte-form/src/FieldGroup/withFields.public.ts:77](https://github.com/TanStack/form/blob/main/packages/svelte-form/src/FieldGroup/withFields.public.ts#L77)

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

Defined in: [packages/svelte-form/src/FieldGroup/withFields.public.ts:84](https://github.com/TanStack/form/blob/main/packages/svelte-form/src/FieldGroup/withFields.public.ts#L84)

Binds a component's virtual field API to concrete paths in a form.

***

### fields

```ts
fields: SvelteFieldGroup<TFields, TComponents>;
```

Defined in: [packages/svelte-form/src/FieldGroup/withFields.public.ts:82](https://github.com/TanStack/form/blob/main/packages/svelte-form/src/FieldGroup/withFields.public.ts#L82)

The virtual field-group API injected into the bound component.
