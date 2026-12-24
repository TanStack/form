---
id: SvelteForm
title: SvelteForm
---

```ts
type SvelteForm<TOptions> = unknown extends TOptions ? TanStackFormApi<FormApi<any, any, any>, SharedFormComponentMap> : TOptions extends AnyFormOptions ? OptionsInferredForm<TOptions> : TOptions extends FormOptionsApi<infer TComponents> ? TanStackFormApi<FormApi<any, any, any>, SharedFormComponentMap<TComponents>> : never;
```

Defined in: [packages/svelte-form/src/types.public.ts:70](https://github.com/TanStack/form/blob/main/packages/svelte-form/src/types.public.ts#L70)

A type helper for forms passed to reusable Svelte components.

Use `SvelteForm` to accept any Svelte form. If the component needs
specific fields, use `SvelteForm<typeof options>` to preserve the field
names and value types inferred from `formOptions`.

## Type Parameters

### TOptions

`TOptions` *extends* `AnyFormOptions` \| `FormOptionsApi`\<`unknown`\> = `any`

The type of a reusable options object or of the
`appFormOptions` function returned by `createFormHook`.

## Example

```ts
// A reset button can reset any Svelte form.
type ResetButtonProps = { form: SvelteForm }

// A profile editor needs a specific form
const profileOptions = formOptions({ defaultValues: { name: '' } })
type ProfileProps = { form: SvelteForm<typeof profileOptions> }
```
