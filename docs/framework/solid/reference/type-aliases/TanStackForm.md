---
id: TanStackForm
title: TanStackForm
---

```ts
type TanStackForm<TOptions> = unknown extends TOptions ? InferredFormApi<FormApi<any, any, any>, any> : TOptions extends FormOptions<infer TFormData, any, infer TFormValidators, infer TSubmitReturn, infer TComponents, infer TSubmitMeta> ? InferredFormApi<FormApi<TFormData, GetSharedFormErrorTypes<TFormValidators, TSubmitReturn>, TSubmitMeta>, TComponents extends AnySolidFormComponentMap ? TComponents : DefaultSolidFormComponentMap> : never;
```

Defined in: [packages/solid-form/src/types.public.ts:39](https://github.com/TanStack/form/blob/main/packages/solid-form/src/types.public.ts#L39)

A type helper for forms passed to Solid components or utility functions.

Use `TanStackForm` without a type argument to accept any form from
`createForm` or `useAppForm`.

## Type Parameters

### TOptions

`TOptions` *extends* `AnyFormOptions` = `any`

The type of the form options. Pass `typeof options`
to infer field names and value types from the options returned by
`formOptions` or `appFormOptions`.

## Example

```tsx
const options = formOptions({ defaultValues: { name: '' } })

type MyForm = TanStackForm<typeof options>

function Greeting(props: { form: MyForm }) {
  return (
    <props.form.Subscribe selector={(state) => state.values.name}>
      {(name) => <p>Hello, {name().trim() || 'guest'}!</p>}
    </props.form.Subscribe>
  )
}
```
