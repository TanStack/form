---
id: SvelteFormGroupApi
title: SvelteFormGroupApi
---

Defined in: [packages/svelte-form/src/SvelteForm/Components.public.ts:301](https://github.com/TanStack/form/blob/main/packages/svelte-form/src/SvelteForm/Components.public.ts#L301)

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

Defined in: [packages/svelte-form/src/SvelteForm/Components.public.ts:314](https://github.com/TanStack/form/blob/main/packages/svelte-form/src/SvelteForm/Components.public.ts#L314)

***

### Field

```ts
Field: SvelteFormGroupFieldComponent<TGroupValue, 
  | ExtractSubfieldError<TGroupError>
| ExtractSubfieldError<FormErrorTypesOf<TForm>>, TForm, TFieldComponents>;
```

Defined in: [packages/svelte-form/src/SvelteForm/Components.public.ts:307](https://github.com/TanStack/form/blob/main/packages/svelte-form/src/SvelteForm/Components.public.ts#L307)
