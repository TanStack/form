---
id: SvelteFormGroupApi
title: SvelteFormGroupApi
---

Defined in: [packages/svelte-form/src/Components.public.ts:274](https://github.com/TanStack/form/blob/main/packages/svelte-form/src/Components.public.ts#L274)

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

`TFieldComponents` *extends* `Record`\<`string`, `Component`\<`any`\>\>

## Properties

### ArrayField

```ts
ArrayField: SvelteFormGroupArrayFieldComponent<TGroupValue, 
  | ExtractSubfieldError<TGroupError>
| ExtractSubfieldError<FormErrorTypesOf<TForm>>, TForm, TFieldComponents>;
```

Defined in: [packages/svelte-form/src/Components.public.ts:287](https://github.com/TanStack/form/blob/main/packages/svelte-form/src/Components.public.ts#L287)

***

### Field

```ts
Field: SvelteFormGroupFieldComponent<TGroupValue, 
  | ExtractSubfieldError<TGroupError>
| ExtractSubfieldError<FormErrorTypesOf<TForm>>, TForm, TFieldComponents>;
```

Defined in: [packages/svelte-form/src/Components.public.ts:280](https://github.com/TanStack/form/blob/main/packages/svelte-form/src/Components.public.ts#L280)

***

### Subscribe

```ts
Subscribe: SvelteFormGroupSubscribeComponent<TGroupValue, TGroupError>;
```

Defined in: [packages/svelte-form/src/Components.public.ts:294](https://github.com/TanStack/form/blob/main/packages/svelte-form/src/Components.public.ts#L294)
