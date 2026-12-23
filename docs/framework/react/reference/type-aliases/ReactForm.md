---
id: ReactForm
title: ReactForm
---

```ts
type ReactForm<TOptions> = unknown extends TOptions ? TanStackFormApi<FormApi<any, any, any>, SharedFormComponentMap> : TOptions extends AnyFormOptions ? OptionsInferredForm<TOptions> : TOptions extends FormOptionsApi<infer TComponents> ? TanStackFormApi<FormApi<any, any, any>, SharedFormComponentMap<TComponents>> : never;
```

Defined in: [packages/react-form/src/types.public.ts:80](https://github.com/TanStack/form/blob/main/packages/react-form/src/types.public.ts#L80)

A type helper for forms passed to reusable React components.

Use `ReactForm<typeof options>` to retain the value type from reusable form
options. Use `ReactForm` to accept any form from `useForm` or `useAppForm`.

## Type Parameters

### TOptions

`TOptions` *extends* `AnyFormOptions` \| `FormOptionsApi`\<`unknown`\> = `any`

The type of reusable form options or an `appFormOptions`
helper.

## Example

```tsx
// Accepts any React form.
function SharedForm({ form }: { form: ReactForm }) {
  // ...
  return null
}

// Keeps the value type from reusable form options.
const profileOptions = formOptions({
  defaultValues: { name: '' },
})

type ProfileForm = ReactForm<typeof profileOptions>

function ProfileForm({ form }: { form: ProfileForm }) {
  // ...
  return null
}
```
