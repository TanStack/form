---
id: FormContextHelper
title: FormContextHelper
---

Defined in: [packages/svelte-form/src/AppForm/helpers/formContext.public.ts:29](https://github.com/TanStack/form/blob/main/packages/svelte-form/src/AppForm/helpers/formContext.public.ts#L29)

Creates typed Svelte contexts so descendants can access a form without
receiving it as a prop.

Use `getFormHookHelpers().formContext` to access this helper.

## Methods

### create()

```ts
create<TOptions>(options): FormContext<TOptions>;
```

Defined in: [packages/svelte-form/src/AppForm/helpers/formContext.public.ts:66](https://github.com/TanStack/form/blob/main/packages/svelte-form/src/AppForm/helpers/formContext.public.ts#L66)

Creates a `[getForm, setForm]` pair for sharing a form with descendants.

Pass reusable form options to infer a specific form type, or pass the
`appFormOptions` function to accept any form from that hook. Each call
creates a separate context, even with the same options. Share the pair
between components.

During initialization, call `setForm(form)` in the parent and `getForm()`
in a descendant. The setter returns the form. The getter reads from the
nearest ancestor that used this setter and throws if there is none.

#### Type Parameters

##### TOptions

`TOptions` *extends* `AnyFormOptions` \| `FormOptionsApi`\<`unknown`\>

Library-managed. Do not specify explicitly.

#### Parameters

##### options

`TOptions`

#### Returns

[`FormContext`](../type-aliases/FormContext.md)\<`TOptions`\>

#### Example

```ts
// In a shared module, create a context for the profile form.
const { formContext } = getFormHookHelpers()
export const profileOptions = appFormOptions({
  defaultValues: { name: '' },
})
export const [getProfileForm, setProfileForm] =
  formContext.create(profileOptions)

// For a separate context that accepts any form from the hook,
// pass the options function itself.
export const [getAppForm, setAppForm] = formContext.create(appFormOptions)

// In the parent component, provide the profile form.
const form = createAppForm(() => profileOptions)
setProfileForm(form)

// In a descendant component, read the same form.
const profile = getProfileForm()
```
