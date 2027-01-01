---
id: FormContext
title: FormContext
---

```ts
type FormContext<TOptions> = [() => TanStackForm<TOptions>, (form) => TanStackForm<TOptions>];
```

Defined in: [packages/svelte-form/src/AppForm/helpers/formContext.public.ts:16](https://github.com/TanStack/form/blob/main/packages/svelte-form/src/AppForm/helpers/formContext.public.ts#L16)

A getter and setter that share a form through the same Svelte context.

Destructure the pair as `[getForm, setForm]`. Call each function during
component initialization.

- `getForm()` returns the form from the nearest ancestor that called
  `setForm`. It throws if no ancestor provided a form with this setter.
- `setForm(form)` makes the form available to descendants and returns it.

## Type Parameters

### TOptions

`TOptions` *extends* `AnyFormOptions` \| `FormOptionsApi`\<`unknown`\>

Library-managed. Do not specify explicitly.
