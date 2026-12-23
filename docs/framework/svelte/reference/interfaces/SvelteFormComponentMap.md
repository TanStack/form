---
id: SvelteFormComponentMap
title: SvelteFormComponentMap
---

Defined in: [packages/svelte-form/src/AppForm/componentMap.public.ts:33](https://github.com/TanStack/form/blob/main/packages/svelte-form/src/AppForm/componentMap.public.ts#L33)

The form and field components registered together with `createFormHook`.

## Type Parameters

### TFormComponents

`TFormComponents` *extends* [`SvelteFormComponents`](../type-aliases/SvelteFormComponents.md)

Library-managed. Do not specify explicitly.

### TFieldComponents

`TFieldComponents` *extends* [`SvelteComponentTree`](../type-aliases/SvelteComponentTree.md)

Library-managed. Do not specify explicitly.

## Properties

### fieldComponents

```ts
readonly fieldComponents: TFieldComponents;
```

Defined in: [packages/svelte-form/src/AppForm/componentMap.public.ts:40](https://github.com/TanStack/form/blob/main/packages/svelte-form/src/AppForm/componentMap.public.ts#L40)

Components and nested groups available on fields, such as `field.inputs.TextField`.

***

### formComponents

```ts
readonly formComponents: TFormComponents;
```

Defined in: [packages/svelte-form/src/AppForm/componentMap.public.ts:38](https://github.com/TanStack/form/blob/main/packages/svelte-form/src/AppForm/componentMap.public.ts#L38)

Components available directly on each form, such as `form.SubmitButton`.
