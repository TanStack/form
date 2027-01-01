---
id: TanStackForm
title: TanStackForm
---

```ts
type TanStackForm<TOptions> = unknown extends TOptions ? InferredFormApi<FormApi<any, any, any>, SharedFormComponentMap> : TOptions extends AnyFormOptions ? OptionsInferredForm<TOptions> : TOptions extends FormOptionsApi<infer TComponents> ? InferredFormApi<FormApi<any, any, any>, SharedFormComponentMap<TComponents>> : never;
```

Defined in: [packages/svelte-form/src/types.public.ts:77](https://github.com/TanStack/form/blob/main/packages/svelte-form/src/types.public.ts#L77)

A type helper for forms passed to Svelte components or utility functions.

Use `TanStackForm` without a type argument to accept any form from
`createForm` or `createAppForm`.

## Type Parameters

### TOptions

`TOptions` *extends* `AnyFormOptions` \| `FormOptionsApi`\<`unknown`\> = `any`

The type of the form options or the hook's
`appFormOptions` function.

- Pass `typeof options` to infer field names and value types from the options
  returned by `formOptions` or `appFormOptions`.
- Pass `typeof appFormOptions` to access the hook's
  registered form components even when forms have different fields.

## Example

```svelte
<script lang="ts">
  const options = formOptions({ defaultValues: { name: '' } })

  type MyForm = TanStackForm<typeof options>

  const { form }: { form: MyForm } = $props()
</script>

<p>Hello, {form.state.values.name.trim() || 'guest'}!</p>
```
