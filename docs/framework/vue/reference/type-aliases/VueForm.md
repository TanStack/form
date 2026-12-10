---
id: VueForm
title: VueForm
---

```ts
type VueForm<TOptions> = unknown extends TOptions ? TanStackFormApi<FormApi<any, any, any>, any> : TOptions extends FormOptions<infer TFormData, any, infer TFormValidators, infer TSubmitReturn, infer TComponents, infer TSubmitMeta> ? TanStackFormApi<FormApi<TFormData, GetSharedFormErrorTypes<TFormValidators, TSubmitReturn>, TSubmitMeta>, TComponents extends AnyVueFormComponentMap ? TComponents : DefaultVueFormComponentMap> : never;
```

Defined in: [packages/vue-form/src/types.public.ts:44](https://github.com/TanStack/form/blob/main/packages/vue-form/src/types.public.ts#L44)

A type helper for forms passed to reusable Vue components.

Use `VueForm<typeof options>` to retain the value type from reusable form
options. Use `VueForm` to accept any form from `useForm` or `useAppForm`.

## Type Parameters

### TOptions

`TOptions` *extends* `AnyFormOptions` = `any`

The type of reusable form or app-form options.

## Examples

```vue
<script setup lang="ts">
// Accepts any Vue form.
defineProps<{ form: VueForm }>()
</script>
```

```vue
<script setup lang="ts">
// Keeps the value type from reusable form options.
const profileOptions = formOptions({
  defaultValues: { name: '' },
})

type ProfileForm = VueForm<typeof profileOptions>

defineProps<{ form: ProfileForm }>()
</script>
```
