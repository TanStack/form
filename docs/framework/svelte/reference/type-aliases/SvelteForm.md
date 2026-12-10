---
id: SvelteForm
title: SvelteForm
---

```ts
type SvelteForm<TOptions> = unknown extends TOptions ? TanStackFormApi<FormApi<any, any, any>, any> : TOptions extends FormOptions<infer TFormData, any, infer TFormValidators, infer TSubmitReturn, infer TComponents, infer TSubmitMeta> ? TanStackFormApi<FormApi<TFormData, GetSharedFormErrorTypes<TFormValidators, TSubmitReturn>, TSubmitMeta>, TComponents extends AnySvelteFormComponentMap ? TComponents : DefaultSvelteFormComponentMap> : never;
```

Defined in: [packages/svelte-form/src/types.public.ts:44](https://github.com/TanStack/form/blob/main/packages/svelte-form/src/types.public.ts#L44)

A type helper for forms passed to reusable Svelte components.

Use `SvelteForm<typeof options>` to retain the value type from reusable form
options. Use `SvelteForm` to accept any form from `createForm` or `useAppForm`.

## Type Parameters

### TOptions

`TOptions` *extends* `AnyFormOptions` = `any`

The type of reusable form or app-form options.

## Examples

```svelte
<script lang="ts">
  // Accepts any Svelte form.
  const { form }: { form: SvelteForm } = $props()
</script>
```

```svelte
<script lang="ts">
  // Keeps the value type from reusable form options.
  const profileOptions = formOptions({
    defaultValues: { name: '' },
  })

  type ProfileForm = SvelteForm<typeof profileOptions>

  const { form }: { form: ProfileForm } = $props()
</script>
```
