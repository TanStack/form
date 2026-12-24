---
id: FormHookHelpers
title: FormHookHelpers
---

Defined in: [packages/svelte-form/src/AppForm/helpers/getFormHookHelpers.public.ts:16](https://github.com/TanStack/form/blob/main/packages/svelte-form/src/AppForm/helpers/getFormHookHelpers.public.ts#L16)

Helpers for preparing Svelte components for `createFormHook` and sharing
forms through Svelte context.

Use [getFormHookHelpers](../functions/getFormHookHelpers.md) to access these helpers.

## Properties

### fieldComponent

```ts
fieldComponent: FieldComponentHelper;
```

Defined in: [packages/svelte-form/src/AppForm/helpers/getFormHookHelpers.public.ts:24](https://github.com/TanStack/form/blob/main/packages/svelte-form/src/AppForm/helpers/getFormHookHelpers.public.ts#L24)

Prepares components for registration in `createFormHook`'s `fieldComponents`.

Use `strict()` for an exact value type match or `loose()` when the component
can accept narrower field types. Set `replaceProperty` to pass the current
field to a component prop.

***

### formComponent

```ts
formComponent: FormComponentHelper;
```

Defined in: [packages/svelte-form/src/AppForm/helpers/getFormHookHelpers.public.ts:30](https://github.com/TanStack/form/blob/main/packages/svelte-form/src/AppForm/helpers/getFormHookHelpers.public.ts#L30)

Prepares components for registration in `createFormHook`'s `formComponents`.

Use `create()` to select the prop that receives the current form.

***

### formContext

```ts
formContext: FormContextHelper;
```

Defined in: [packages/svelte-form/src/AppForm/helpers/getFormHookHelpers.public.ts:36](https://github.com/TanStack/form/blob/main/packages/svelte-form/src/AppForm/helpers/getFormHookHelpers.public.ts#L36)

Creates a typed Svelte context for sharing a form with descendants.

`create()` returns a getter and a setter for the form.
