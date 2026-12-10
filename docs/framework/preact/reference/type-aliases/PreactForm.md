---
id: PreactForm
title: PreactForm
---

```ts
type PreactForm<TOptions> = unknown extends TOptions ? TanStackFormApi<FormApi<any, any, any>, any> : TOptions extends FormOptions<infer TFormData, any, infer TFormValidators, infer TSubmitReturn, infer TComponents, infer TSubmitMeta> ? TanStackFormApi<FormApi<TFormData, GetSharedFormErrorTypes<TFormValidators, TSubmitReturn>, TSubmitMeta>, TComponents extends AnyPreactFormComponentMap ? TComponents : DefaultPreactFormComponentMap> : never;
```

Defined in: [packages/preact-form/src/types.public.ts:43](https://github.com/TanStack/form/blob/main/packages/preact-form/src/types.public.ts#L43)

A type helper for forms passed to reusable Preact components.

Use `PreactForm<typeof options>` to retain the value type from reusable form
options. Use `PreactForm` to accept any form from `useForm` or `useAppForm`.

## Type Parameters

### TOptions

`TOptions` *extends* `AnyFormOptions` = `any`

The type of reusable form or app-form options.

## Example

```tsx
// Accepts any Preact form.
function SharedForm({ form }: { form: PreactForm }) {
  // ...
  return null
}

// Keeps the value type from reusable form options.
const profileOptions = formOptions({
  defaultValues: { name: '' },
})

type ProfileForm = PreactForm<typeof profileOptions>

function ProfileForm({ form }: { form: ProfileForm }) {
  // ...
  return null
}
```
