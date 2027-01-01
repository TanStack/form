---
id: InferredFieldApi
title: InferredFieldApi
---

```ts
type InferredFieldApi<TFieldValue, TFieldError, TForm, TFieldComponents> = FieldApi<TFieldValue, TFieldError, TForm> & FieldComponentsMatchingType<TFieldComponents, TFieldValue>;
```

Defined in: [packages/vue-form/src/VueForm/Components.public.ts:70](https://github.com/TanStack/form/blob/main/packages/vue-form/src/VueForm/Components.public.ts#L70)

## Type Parameters

### TFieldValue

`TFieldValue`

### TFieldError

`TFieldError`

### TForm

`TForm`

### TFieldComponents

`TFieldComponents` *extends* `Record`\<`string`, `Component`\>
