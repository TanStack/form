---
id: InferredFieldApi
title: InferredFieldApi
---

```ts
type InferredFieldApi<TFieldValue, TFieldError, TForm, TFieldComponents> = FieldApi<TFieldValue, TFieldError, TForm> & FieldComponentsMatchingType<TFieldComponents, FieldApi<TFieldValue, TFieldError, TForm>>;
```

Defined in: [packages/react-form/src/ReactForm/Components.public.ts:130](https://github.com/TanStack/form/blob/main/packages/react-form/src/ReactForm/Components.public.ts#L130)

## Type Parameters

### TFieldValue

`TFieldValue`

### TFieldError

`TFieldError`

### TForm

`TForm`

### TFieldComponents

`TFieldComponents` *extends* [`ReactComponentTree`](ReactComponentTree.md)
