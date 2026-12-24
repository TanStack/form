---
id: WithFormFieldComponents
title: WithFormFieldComponents
---

```ts
type WithFormFieldComponents<TComponents, TFieldComponents> = WithLocalFields<TComponents, TFieldComponents>;
```

Defined in: [packages/svelte-form/src/AppForm/appFormOptions.public.ts:62](https://github.com/TanStack/form/blob/main/packages/svelte-form/src/AppForm/appFormOptions.public.ts#L62)

Combines the form and field components registered with `createFormHook`
with the additional field components registered for one form.

## Type Parameters

### TComponents

`TComponents` *extends* [`AnySvelteFormComponentMap`](AnySvelteFormComponentMap.md)

Library-managed. Do not specify explicitly.

### TFieldComponents

`TFieldComponents` *extends* [`SvelteComponentTree`](SvelteComponentTree.md)

Library-managed. Do not specify explicitly.
