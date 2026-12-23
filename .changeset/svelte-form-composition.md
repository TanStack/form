---
'@tanstack/svelte-form': minor
---

Feat(svelte): port the form composition of React

- `getFormHookHelpers()` now returns `fieldComponent`, `formComponent` and `formContext`.
- `formContext.create(options)` returns a typed `[get, set]` pair from Svelte's `createContext`, so Svelte 5.40 or later is required.
- `fieldComponents` can be grouped in namespaces: `<field.inputs.TextField />`.
- `fieldComponents` and `formComponents` are now optional in `createFormHook`.
- `form.ArrayField` takes `subscribeToMeta` to update when the array field's meta changes.
- `SvelteForm<typeof appFormOptions>` types any form of one `createFormHook`, with its components.
- Omitted `field` or `form` props now respect union props.

BREAKING changes:

- `createFormHook` no longer returns `useAppForm`. Use `createAppForm` instead.
- `createFormHook` no longer returns `useFormContext`. Use `formComponent.create` or the getter of `formContext.create` instead.
- `form.AppForm` no longer exists: registered form components provide their form themselves.
- `SvelteAppFormApi` and `AppFormComponent` are removed. `createAppForm` returns a `TanStackFormApi`.

| Old implementation                                            | New implementation                                                             |
| ------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| `const { useAppForm } = createFormHook(options)`              | `const { createAppForm } = createFormHook(options)`                            |
| `const { fieldComponent, fieldBrand } = getFormHookHelpers()` | `const { fieldComponent, formComponent } = getFormHookHelpers()`               |
| `fieldComponent.strict(TextInput, 'field')`                   | `fieldComponent.strict()({ component: TextInput, replaceProperty: 'field' })`  |
| `fieldComponent.loose(FieldErrors, 'field')`                  | `fieldComponent.loose()({ component: FieldErrors, replaceProperty: 'field' })` |
| `fieldBrand.strict<string>()(Adornment)`                      | `fieldComponent.strict<string>()({ component: Adornment })`                    |
| `fieldBrand.loose<unknown>()(Description)`                    | `fieldComponent.loose<unknown>()({ component: Description })`                  |
| `const form = useFormContext()` in a form component           | `formComponent.create({ component, replaceProperty: 'form' })`                 |
