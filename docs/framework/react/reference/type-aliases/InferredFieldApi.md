---
id: InferredFieldApi
title: InferredFieldApi
---

```ts
type InferredFieldApi<TFieldValue, TFieldError, TForm, TFieldComponents> = ReactFieldApi<TFieldValue, TFieldError, TForm, TFieldComponents> & FilteredFieldComponents<TFieldComponents, TFieldValue>;
```

Defined in: [packages/react-form/src/ReactForm/Components.public.ts:139](https://github.com/TanStack/form/blob/main/packages/react-form/src/ReactForm/Components.public.ts#L139)

## Type Parameters

### TFieldValue

`TFieldValue`

### TFieldError

`TFieldError`

### TForm

`TForm`

### TFieldComponents

`TFieldComponents` *extends* `FieldComponentTree`
