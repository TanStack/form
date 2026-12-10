---
id: AngularForm
title: AngularForm
---

```ts
type AngularForm<TOptions> = unknown extends TOptions ? FormApi<any, any, any> : TOptions extends FormOptions<infer TFormData, any, infer TValidators, infer TSubmitReturn, any, infer TSubmitMeta> ? FormApi<TFormData, GetSharedFormErrorTypes<TValidators, TSubmitReturn>, TSubmitMeta> : never;
```

Defined in: [types.public.ts:41](https://github.com/TanStack/form/blob/main/packages/angular-form/src/types.public.ts#L41)

A type helper for forms passed to reusable Angular components.

Use `AngularForm<typeof options>` to retain the value type from reusable form
options. Use `AngularForm` to accept any form from `injectForm`.

## Type Parameters

### TOptions

`TOptions` *extends* `AnyFormOptions` = `any`

The type of reusable form options.

## Examples

```ts
// Accepts any Angular form.
@Component({ selector: 'app-shared-form', template: '' })
export class SharedForm {
  form = input.required<AngularForm>()
}
```

```ts
// Keeps the value type from reusable form options.
const profileOptions = formOptions({
  defaultValues: { name: '' },
})

type ProfileForm = AngularForm<typeof profileOptions>

@Component({ selector: 'app-profile-form', template: '' })
export class ProfileFormComponent {
  form = input.required<ProfileForm>()
}
```
