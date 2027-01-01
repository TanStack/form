---
id: InferredFieldApi
title: InferredFieldApi
---

```ts
type InferredFieldApi<TFieldValue, TFieldError, TForm, TFieldComponents> = Accessor<FieldApi<TFieldValue, TFieldError, TForm>> & FieldComponentsMatchingType<TFieldComponents, TFieldValue>;
```

Defined in: [packages/solid-form/src/Components.public.ts:67](https://github.com/TanStack/form/blob/main/packages/solid-form/src/Components.public.ts#L67)

## Type Parameters

### TFieldValue

`TFieldValue`

### TFieldError

`TFieldError`

### TForm

`TForm`

### TFieldComponents

`TFieldComponents` *extends* `Record`\<`string`, `Component`\<`any`\>\>
