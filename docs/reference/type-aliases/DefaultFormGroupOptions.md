---
id: DefaultFormGroupOptions
title: DefaultFormGroupOptions
---

```ts
type DefaultFormGroupOptions = ComposeOptions<Pick<FormGroupOptions<unknown, string, unknown, FormGroupValidators<unknown, unknown>, ScopedErrorTypes, void, unknown>, "onSubmitInvalid">, "onSubmitInvalid">;
```

Defined in: [defaultOptions.public.ts:130](https://github.com/TanStack/form/blob/main/packages/form-core/src/defaultOptions.public.ts#L130)

Define reusable form group options.

Only `onSubmitInvalid` is supported. A local function replaces a bare default
function. Use a [DefaultOptionConfig](../interfaces/DefaultOptionConfig.md) wrapper to call both functions
in the selected order.

Form and group values passed to these functions are typed as `unknown`.
Put behavior that needs specific value types in the local form-group options.
