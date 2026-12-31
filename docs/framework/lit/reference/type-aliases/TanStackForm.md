---
id: TanStackForm
title: TanStackForm
---

```ts
type TanStackForm<TOptions> = unknown extends TOptions ? TanStackFormController<any, any, any, any, any, any> : TOptions extends FormOptions<infer TFormData, any, infer TValidators, infer TSubmitReturn, any, infer TSubmitMeta> ? TanStackFormController<TFormData, any, any, any, GetSharedFormErrorTypes<TValidators, TSubmitReturn>, TSubmitMeta> : never;
```

Defined in: [types.public.ts:34](https://github.com/TanStack/form/blob/main/packages/lit-form/src/types.public.ts#L34)

A type helper for form controllers passed to Lit components or utility functions.

Use `TanStackForm` without a type argument to accept any
`TanStackFormController`.

## Type Parameters

### TOptions

`TOptions` *extends* `AnyFormOptions` = `any`

The type of the form options. Pass `typeof options`
to infer field names and value types from the options returned by
`formOptions`.

## Example

```ts
const options = formOptions({ defaultValues: { name: '' } })

type MyForm = TanStackForm<typeof options>

function greeting(form: MyForm) {
  return form.subscribe(
    (state) => state.values.name,
    (name) => html`<p>Hello, ${name.trim() || 'guest'}!</p>`,
  )
}
```
