---
id: SvelteFieldGroup
title: SvelteFieldGroup
---

```ts
type SvelteFieldGroup<TFields, TFieldComponents> = FieldGroupApi<FieldGroupFieldData<TFields>, TFieldComponents> & object;
```

Defined in: [packages/svelte-form/src/FieldGroup/withFields.public.ts:30](https://github.com/TanStack/form/blob/main/packages/svelte-form/src/FieldGroup/withFields.public.ts#L30)

## Type Declaration

### \[fieldGroupFieldComponentsSymbol\]

```ts
readonly [fieldGroupFieldComponentsSymbol]: TFieldComponents;
```

### \[fieldGroupFieldsSymbol\]

```ts
readonly [fieldGroupFieldsSymbol]: TFields;
```

## Type Parameters

### TFields

`TFields` *extends* `FieldGroupFields`

### TFieldComponents

`TFieldComponents` *extends* [`SvelteComponentTree`](SvelteComponentTree.md) = `Record`\<`never`, `never`\>
