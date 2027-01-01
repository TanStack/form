---
id: TanStackForm
title: TanStackForm
---

```ts
type TanStackForm<TOptions> = unknown extends TOptions ? InferredFormApi<FormApi<any, any, any>, SharedFormComponentMap> : TOptions extends AnyFormOptions ? OptionsInferredForm<TOptions> : TOptions extends 
  | AppFormOptionsApi<infer TComponents>
  | FormOptionsApi<infer TComponents> ? InferredFormApi<FormApi<any, any, any>, SharedFormComponentMap<TComponents>> : never;
```

Defined in: [packages/react-form/src/types.public.ts:76](https://github.com/TanStack/form/blob/main/packages/react-form/src/types.public.ts#L76)

A type helper for forms passed to React components or utility functions.

Use `TanStackForm` without a type argument to accept any form from
`useForm` or `useAppForm`.

## Type Parameters

### TOptions

`TOptions` *extends* 
  \| `AnyFormOptions`
  \| `FormOptionsApi`\<`unknown`\>
  \| [`AppFormOptionsApi`](../interfaces/AppFormOptionsApi.md)\<`unknown`\> = `any`

The type of the form options or the hook's
`appFormOptions` function.

- Pass `typeof options` to infer field names and value types from the options
  returned by `formOptions` or `appFormOptions`.
- Pass `typeof appFormOptions` to access the hook's
  registered form components even when forms have different fields.

## Example

```tsx
const options = formOptions({ defaultValues: { name: '' } })

type MyForm = TanStackForm<typeof options>

function Greeting({ form }: { form: MyForm }) {
  return (
    <form.Subscribe selector={(state) => state.values.name}>
      {(name) => <p>Hello, {name.trim() || 'guest'}!</p>}
    </form.Subscribe>
  )
}
```
