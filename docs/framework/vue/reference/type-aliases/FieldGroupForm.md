---
id: FieldGroupForm
title: FieldGroupForm
---

```ts
type FieldGroupForm<TFieldComponents, TFormData> = FormApi<TFormData, any, any> & VueTanStackFormComponents<FormApi<TFormData, any, any>, TFieldComponents>;
```

Defined in: [packages/vue-form/src/FieldGroup/withFields.public.ts:33](https://github.com/TanStack/form/blob/main/packages/vue-form/src/FieldGroup/withFields.public.ts#L33)

## Type Parameters

### TFieldComponents

`TFieldComponents` *extends* `Record`\<`string`, `Component`\> = `Record`\<`never`, `never`\>

### TFormData

`TFormData` = `any`
