---
id: CompatibleFormComponents
title: CompatibleFormComponents
---

```ts
type CompatibleFormComponents<TComponents, TFormComponents, TFieldComponents> = { [K in keyof TComponents]: CompatibleFormComponent<TComponents[K], TFormComponents, TFieldComponents> };
```

Defined in: [packages/svelte-form/src/AppForm/helpers/formComponent.public.ts:63](https://github.com/TanStack/form/blob/main/packages/svelte-form/src/AppForm/helpers/formComponent.public.ts#L63)

Checks whether the form that `createFormHook` provides meets the prop
requirements of each component prepared with `formComponent.create()`.

If a form prop requires specific form or field components, register them
in the same hook. This check skips components you register directly.

## Type Parameters

### TComponents

`TComponents`

Library-managed. Do not specify explicitly.

### TFormComponents

`TFormComponents` *extends* [`SvelteFormComponents`](SvelteFormComponents.md)

Library-managed. Do not specify explicitly.

### TFieldComponents

`TFieldComponents` *extends* [`SvelteComponentTree`](SvelteComponentTree.md)

Library-managed. Do not specify explicitly.
