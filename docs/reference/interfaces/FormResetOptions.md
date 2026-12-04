---
id: FormResetOptions
title: FormResetOptions
---

Defined in: [FormApi/FormApi.public.ts:154](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/FormApi.public.ts#L154)

Controls whether [reset](FormApi.md#reset) replaces the form's default
values when new values are supplied.

## Properties

### updateDefaultValues?

```ts
optional updateDefaultValues?: boolean;
```

Defined in: [FormApi/FormApi.public.ts:165](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/FormApi.public.ts#L165)

Whether the values supplied to `reset` also replace the form's `defaultValues`.

When `false`, the form preserves the existing defaults.
`isDefaultValue` and later `form.reset()` calls use those existing `defaultValues`.

This option has no effect when reset values are omitted.

#### Default

```ts
true
```
