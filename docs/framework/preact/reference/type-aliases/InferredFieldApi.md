---
id: InferredFieldApi
title: InferredFieldApi
---

```ts
type InferredFieldApi<TFieldValue, TFieldError, TForm, TFieldComponents> = FieldApi<TFieldValue, TFieldError, TForm> & FieldComponentsMatchingType<TFieldComponents, TFieldValue>;
```

Defined in: [packages/preact-form/src/PreactForm/Components.public.ts:83](https://github.com/TanStack/form/blob/main/packages/preact-form/src/PreactForm/Components.public.ts#L83)

## Type Parameters

### TFieldValue

`TFieldValue`

### TFieldError

`TFieldError`

### TForm

`TForm`

### TFieldComponents

`TFieldComponents` *extends* `Record`\<`string`, `FunctionComponent`\<`any`\>\>
