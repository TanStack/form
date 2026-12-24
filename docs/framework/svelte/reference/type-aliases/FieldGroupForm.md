---
id: FieldGroupForm
title: FieldGroupForm
---

```ts
type FieldGroupForm<TFieldComponents, TFormData> = FormApi<TFormData, any, any> & SvelteTanStackFormComponents<FormApi<TFormData, any, any>, TFieldComponents>;
```

Defined in: [packages/svelte-form/src/FieldGroup/withFields.public.ts:40](https://github.com/TanStack/form/blob/main/packages/svelte-form/src/FieldGroup/withFields.public.ts#L40)

## Type Parameters

### TFieldComponents

`TFieldComponents` *extends* [`SvelteComponentTree`](SvelteComponentTree.md) = `Record`\<`never`, `never`\>

### TFormData

`TFormData` = `any`
