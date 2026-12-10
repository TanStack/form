---
id: LitForm
title: LitForm
---

```ts
type LitForm<TOptions> = unknown extends TOptions ? TanStackFormController<any, any, any, any, any, any> : TOptions extends FormOptions<infer TFormData, any, infer TValidators, infer TSubmitReturn, any, infer TSubmitMeta> ? TanStackFormController<TFormData, any, any, any, GetSharedFormErrorTypes<TValidators, TSubmitReturn>, TSubmitMeta> : never;
```

Defined in: [types.public.ts:42](https://github.com/TanStack/form/blob/main/packages/lit-form/src/types.public.ts#L42)

A type helper for forms passed to reusable Lit components.

Use `LitForm<typeof options>` to retain the value type from reusable form
options. Use `LitForm` to accept any form from `TanStackFormController`.

## Type Parameters

### TOptions

`TOptions` *extends* `AnyFormOptions` = `any`

The type of reusable form options.

## Examples

```ts
// Accepts any Lit form controller.
class SharedForm extends LitElement {
  static properties = { form: { attribute: false } }
  declare form: LitForm
}
```

```ts
// Keeps the value type from reusable form options.
const profileOptions = formOptions({
  defaultValues: { name: '' },
})

type ProfileForm = LitForm<typeof profileOptions>

class ProfileFormElement extends LitElement {
  static properties = { form: { attribute: false } }
  declare form: ProfileForm
}
```
