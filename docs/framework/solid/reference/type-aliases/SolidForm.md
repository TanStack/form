---
id: SolidForm
title: SolidForm
---

```ts
type SolidForm<TOptions> = unknown extends TOptions ? TanStackFormApi<FormApi<any, any, any>, any> : TOptions extends FormOptions<infer TFormData, any, infer TFormValidators, infer TSubmitReturn, infer TComponents, infer TSubmitMeta> ? TanStackFormApi<FormApi<TFormData, GetSharedFormErrorTypes<TFormValidators, TSubmitReturn>, TSubmitMeta>, TComponents extends AnySolidFormComponentMap ? TComponents : DefaultSolidFormComponentMap> : never;
```

Defined in: [packages/solid-form/src/types.public.ts:44](https://github.com/TanStack/form/blob/main/packages/solid-form/src/types.public.ts#L44)

A type helper for forms passed to reusable Solid components.

Use `SolidForm<typeof options>` to retain the value type from reusable form
options. Use `SolidForm` to accept any form from `createForm` or `useAppForm`.

## Type Parameters

### TOptions

`TOptions` *extends* `AnyFormOptions` = `any`

The type of reusable form or app-form options.

## Example

```tsx
// Accepts any Solid form.
function SharedForm(props: { form: SolidForm }) {
  // ...
  return null
}

// Keeps the value type from reusable form options.
const profileOptions = formOptions({
  defaultValues: { name: '' },
})

type ProfileForm = SolidForm<typeof profileOptions>

function ProfileForm(props: { form: ProfileForm }) {
  // ...
  return null
}
```
