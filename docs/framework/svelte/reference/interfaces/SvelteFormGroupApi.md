---
id: SvelteFormGroupApi
title: SvelteFormGroupApi
---

Defined in: [packages/svelte-form/src/Components.public.ts:333](https://github.com/TanStack/form/blob/main/packages/svelte-form/src/Components.public.ts#L333)

## Extends

- `FormGroupApi`\<`TGroupValue`, `TGroupError`, `TForm`\>

## Type Parameters

### TGroupValue

`TGroupValue`

### TGroupError

`TGroupError` *extends* `ScopedErrorTypes`

### TForm

`TForm`

### TFieldComponents

`TFieldComponents` *extends* [`SvelteComponentTree`](../type-aliases/SvelteComponentTree.md)

## Properties

### ArrayField

```ts
ArrayField: SvelteFormGroupArrayFieldComponent<TGroupValue, 
  | ExtractSubfieldError<TGroupError>
| ExtractSubfieldError<FormErrorTypesOf<TForm>>, TForm, TFieldComponents>;
```

Defined in: [packages/svelte-form/src/Components.public.ts:346](https://github.com/TanStack/form/blob/main/packages/svelte-form/src/Components.public.ts#L346)

***

### Field

```ts
Field: SvelteFormGroupFieldComponent<TGroupValue, 
  | ExtractSubfieldError<TGroupError>
| ExtractSubfieldError<FormErrorTypesOf<TForm>>, TForm, TFieldComponents>;
```

Defined in: [packages/svelte-form/src/Components.public.ts:339](https://github.com/TanStack/form/blob/main/packages/svelte-form/src/Components.public.ts#L339)

***

### Subscribe

```ts
Subscribe: SvelteFormGroupSubscribeComponent<TGroupValue, TGroupError>;
```

Defined in: [packages/svelte-form/src/Components.public.ts:353](https://github.com/TanStack/form/blob/main/packages/svelte-form/src/Components.public.ts#L353)
