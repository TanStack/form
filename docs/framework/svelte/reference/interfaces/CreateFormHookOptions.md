---
id: CreateFormHookOptions
title: CreateFormHookOptions
---

Defined in: [packages/svelte-form/src/AppForm/createFormHookTypes.public.ts:47](https://github.com/TanStack/form/blob/main/packages/svelte-form/src/AppForm/createFormHookTypes.public.ts#L47)

Configures the components and reusable defaults returned by
`createFormHook`.

Form core resolves defaults against local options. Omitted local properties
inherit their defaults. Explicit `undefined` clears defaults only with `replaceDefault`. Listener arrays and
invalid-submit callbacks can compose using `{ value, behaviour }`.

## Example

```ts
const { useAppForm } = createFormHook({
  formComponents: {},
  fieldComponents: {
    TextField,
  },
  defaultOptions: {
    forms: {
      errorVisibility: ({ fieldState }) => fieldState.meta.isBlurred,
    },
    fields: {
      listeners: {
        value: [auditListener],
        behaviour: 'defaultFirst',
      },
    },
  },
})
```

## Extends

- [`SvelteFormComponentMap`](SvelteFormComponentMap.md)\<`TFormComponents`, `TFieldComponents`\>

## Type Parameters

### TFormComponents

`TFormComponents` *extends* `Record`\<`string`, `Component`\<`any`\>\>

Library-managed. Do not specify explicitly.

### TFieldComponents

`TFieldComponents` *extends* `Record`\<`string`, `Component`\<`any`\>\>

Library-managed. Do not specify explicitly.

## Properties

### defaultOptions?

```ts
optional defaultOptions?: TanStackFormDefaultOptions;
```

Defined in: [packages/svelte-form/src/AppForm/createFormHookTypes.public.ts:62](https://github.com/TanStack/form/blob/main/packages/svelte-form/src/AppForm/createFormHookTypes.public.ts#L62)

Setup-time defaults for forms, rendered fields and array fields, and form
groups. Field defaults also apply to group subfields rendered through
either the form or group API.

Omitted local properties inherit their defaults. Explicit `undefined` clears
listener or invalid-submit defaults only with `replaceDefault`.
Listener arrays and invalid-submit callbacks accept
`{ value, behaviour }` defaults to select `replaceDefault`, `defaultFirst`,
or `localFirst`. Bare defaults use `replaceDefault`.

***

### fieldComponents

```ts
fieldComponents: TFieldComponents;
```

Defined in: [packages/svelte-form/src/AppForm/componentMap.public.ts:8](https://github.com/TanStack/form/blob/main/packages/svelte-form/src/AppForm/componentMap.public.ts#L8)

#### Inherited from

[`SvelteFormComponentMap`](SvelteFormComponentMap.md).[`fieldComponents`](SvelteFormComponentMap.md#fieldcomponents)

***

### formComponents

```ts
formComponents: TFormComponents;
```

Defined in: [packages/svelte-form/src/AppForm/componentMap.public.ts:7](https://github.com/TanStack/form/blob/main/packages/svelte-form/src/AppForm/componentMap.public.ts#L7)

#### Inherited from

[`SvelteFormComponentMap`](SvelteFormComponentMap.md).[`formComponents`](SvelteFormComponentMap.md#formcomponents)
