---
id: TanStackFieldApi
title: TanStackFieldApi
---

```ts
type TanStackFieldApi<TFieldValue, TFieldError, TForm, TFieldComponents> = FieldApi<TFieldValue, TFieldError, TForm> & FieldComponentsMatchingType<TFieldComponents, TFieldValue>;
```

Defined in: [packages/preact-form/src/PreactForm/Components.public.ts:85](https://github.com/TanStack/form/blob/main/packages/preact-form/src/PreactForm/Components.public.ts#L85)

## Type Parameters

### TFieldValue

`TFieldValue`

### TFieldError

`TFieldError`

### TForm

`TForm`

### TFieldComponents

`TFieldComponents` *extends* `Record`\<`string`, `FunctionComponent`\<`any`\>\>
