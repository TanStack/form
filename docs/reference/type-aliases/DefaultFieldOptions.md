---
id: DefaultFieldOptions
title: DefaultFieldOptions
---

```ts
type DefaultFieldOptions = ComposeOptions<Pick<FieldApiOptions<unknown, string, unknown, FieldValidators<unknown, unknown, unknown, unknown>, never, unknown, ScopedErrorTypes, unknown>, "errorVisibility" | "listeners">, "listeners">;
```

Defined in: [defaultOptions.public.ts:103](https://github.com/TanStack/form/blob/main/packages/form-core/src/defaultOptions.public.ts#L103)

Define reusable field options.

- Supports `errorVisibility` and `listeners`.
- The `listeners` array accepts a [DefaultOptionConfig](../interfaces/DefaultOptionConfig.md) wrapper to
  combine default and local values.

Form and field values passed to these functions are typed as `unknown`.
Put behavior that needs specific value types in the local field options.
