---
id: TanStackForm
title: TanStackForm
---

```ts
type TanStackForm<TOptions> = unknown extends TOptions ? InferredFormApi<FormApi<any, any, any>, any> : TOptions extends FormOptions<infer TFormData, any, infer TFormValidators, infer TSubmitReturn, infer TComponents, infer TSubmitMeta> ? InferredFormApi<FormApi<TFormData, GetSharedFormErrorTypes<TFormValidators, TSubmitReturn>, TSubmitMeta>, TComponents extends AnyVueFormComponentMap ? TComponents : DefaultVueFormComponentMap> : never;
```

Defined in: [packages/vue-form/src/types.public.ts:41](https://github.com/TanStack/form/blob/main/packages/vue-form/src/types.public.ts#L41)

A type helper for forms passed to Vue components or utility functions.

Use `TanStackForm` without a type argument to accept any form from
`useForm` or `useAppForm`.

## Type Parameters

### TOptions

`TOptions` *extends* `AnyFormOptions` = `any`

The type of the form options. Pass `typeof options`
to infer field names and value types from the options returned by
`formOptions` or `appFormOptions`.

## Example

```vue
<script setup lang="ts">
const options = formOptions({ defaultValues: { name: '' } })

type MyForm = TanStackForm<typeof options>

defineProps<{ form: MyForm }>()
</script>

<template>
  <form.Subscribe :selector="(state) => state.values.name" v-slot="name">
    <p>Hello, {{ name.trim() || 'guest' }}!</p>
  </form.Subscribe>
</template>
```
