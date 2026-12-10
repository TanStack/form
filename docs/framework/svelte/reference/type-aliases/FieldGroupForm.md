---
id: FieldGroupForm
title: FieldGroupForm
---

```ts
type FieldGroupForm<TFieldComponents, TFormData> = FormApi<TFormData, any, any> & SvelteTanStackFormComponents<FormApi<TFormData, any, any>, TFieldComponents>;
```

Defined in: [packages/svelte-form/src/FieldGroup/withFields.public.ts:47](https://github.com/TanStack/form/blob/main/packages/svelte-form/src/FieldGroup/withFields.public.ts#L47)

## Type Parameters

### TFieldComponents

`TFieldComponents` *extends* `Record`\<`string`, `Component`\<`any`\>\> = `Record`\<`never`, `never`\>

### TFormData

`TFormData` = `any`
