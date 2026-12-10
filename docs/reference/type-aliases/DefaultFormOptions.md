---
id: DefaultFormOptions
title: DefaultFormOptions
---

```ts
type DefaultFormOptions = ComposeOptions<Pick<FormOptions<unknown, [], unknown, void, unknown, unknown>, "errorVisibility" | "listeners" | "onSubmitInvalid">, "listeners" | "onSubmitInvalid">;
```

Defined in: [defaultOptions.public.ts:85](https://github.com/TanStack/form/blob/main/packages/form-core/src/defaultOptions.public.ts#L85)

Define reusable form options.
- Supports `errorVisibility`, `listeners`, and `onSubmitInvalid`.
- The `listeners` array and `onSubmitInvalid` function accept a
  [DefaultOptionConfig](../interfaces/DefaultOptionConfig.md) wrapper to combine default and local values.

Form values passed to these functions are typed as `unknown`. Put behavior
that needs specific form value types in the local form options.
