---
id: SvelteFormGroupApi
title: SvelteFormGroupApi
---

Defined in: [packages/svelte-form/src/SvelteForm/Components.public.ts:337](https://github.com/TanStack/form/blob/main/packages/svelte-form/src/SvelteForm/Components.public.ts#L337)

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

Defined in: [packages/svelte-form/src/SvelteForm/Components.public.ts:350](https://github.com/TanStack/form/blob/main/packages/svelte-form/src/SvelteForm/Components.public.ts#L350)

***

### Field

```ts
Field: SvelteFormGroupFieldComponent<TGroupValue, 
  | ExtractSubfieldError<TGroupError>
| ExtractSubfieldError<FormErrorTypesOf<TForm>>, TForm, TFieldComponents>;
```

Defined in: [packages/svelte-form/src/SvelteForm/Components.public.ts:343](https://github.com/TanStack/form/blob/main/packages/svelte-form/src/SvelteForm/Components.public.ts#L343)

***

### Subscribe

```ts
Subscribe: SvelteFormGroupSubscribeComponent<TGroupValue, TGroupError>;
```

Defined in: [packages/svelte-form/src/SvelteForm/Components.public.ts:357](https://github.com/TanStack/form/blob/main/packages/svelte-form/src/SvelteForm/Components.public.ts#L357)
