---
id: TanStackFieldApi
title: TanStackFieldApi
---

```ts
type TanStackFieldApi<TFieldValue, TFieldError, TForm, TFieldComponents> = Accessor<FieldApi<TFieldValue, TFieldError, TForm>> & FieldComponentsMatchingType<TFieldComponents, TFieldValue>;
```

Defined in: [packages/solid-form/src/Components.public.ts:69](https://github.com/TanStack/form/blob/main/packages/solid-form/src/Components.public.ts#L69)

## Type Parameters

### TFieldValue

`TFieldValue`

### TFieldError

`TFieldError`

### TForm

`TForm`

### TFieldComponents

`TFieldComponents` *extends* `Record`\<`string`, `Component`\<`any`\>\>
