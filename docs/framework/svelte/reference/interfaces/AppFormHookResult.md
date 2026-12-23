---
id: AppFormHookResult
title: AppFormHookResult
---

Defined in: [packages/svelte-form/src/AppForm/createFormHookTypes.public.ts:110](https://github.com/TanStack/form/blob/main/packages/svelte-form/src/AppForm/createFormHookTypes.public.ts#L110)

Helpers for creating forms, reusable options and field groups with the
components registered in `createFormHook`.

## Type Parameters

### TComponents

`TComponents` *extends* [`AnySvelteFormComponentMap`](../type-aliases/AnySvelteFormComponentMap.md)

Library-managed. Do not specify explicitly.

## Properties

### appFormOptions

```ts
appFormOptions: FormOptionsApi<TComponents>;
```

Defined in: [packages/svelte-form/src/AppForm/createFormHookTypes.public.ts:132](https://github.com/TanStack/form/blob/main/packages/svelte-form/src/AppForm/createFormHookTypes.public.ts#L132)

Defines reusable form options that preserve the types of this hook's
registered components.

Use `SvelteForm<typeof appFormOptions>` to accept any Svelte form with
this hook's registered form and field components. Use the type of the
returned options object to also preserve a specific form's field names
and value types.

#### Example

```ts
// A toolbar needs only the registered components.
type ToolbarForm = SvelteForm<typeof appFormOptions>

// A profile editor also needs the name field.
const profileOptions = appFormOptions({ defaultValues: { name: '' } })
type ProfileForm = SvelteForm<typeof profileOptions>
```

***

### createAppForm

```ts
createAppForm: CreateAppForm<TComponents>;
```

Defined in: [packages/svelte-form/src/AppForm/createFormHookTypes.public.ts:162](https://github.com/TanStack/form/blob/main/packages/svelte-form/src/AppForm/createFormHookTypes.public.ts#L162)

Creates a form with this hook's default options and registered form
and field components.

Call this during component initialization. When reactive values read by
the options function change, Svelte updates the same form instance.

#### Example

```ts
const form = createAppForm(() => ({
  defaultValues: { name: '' },
  onSubmit: ({ value }) => saveProfile(value),
}))
```

***

### defineAppFieldGroup

```ts
defineAppFieldGroup: DefineFieldGroupFn<TComponents["fieldComponents"]>;
```

Defined in: [packages/svelte-form/src/AppForm/createFormHookTypes.public.ts:146](https://github.com/TanStack/form/blob/main/packages/svelte-form/src/AppForm/createFormHookTypes.public.ts#L146)

Defines a reusable field group whose fields have access to this hook's
registered field components. Use `bindComponent` on the result to map
the group's fields to paths in a form.

#### Example

```ts
const contact = defineAppFieldGroup(({ strict }) => ({
  name: strict<string>(),
  email: strict<string>(),
}))
```
