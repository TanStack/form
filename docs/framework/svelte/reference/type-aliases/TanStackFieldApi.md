---
id: TanStackFieldApi
title: TanStackFieldApi
---

```ts
type TanStackFieldApi<TFieldValue, TFieldError, TForm, TFieldComponents> = FieldApi<TFieldValue, TFieldError, TForm> & FieldComponentsMatchingType<TFieldComponents, TFieldValue>;
```

Defined in: [packages/svelte-form/src/Components.public.ts:75](https://github.com/TanStack/form/blob/main/packages/svelte-form/src/Components.public.ts#L75)

## Type Parameters

### TFieldValue

`TFieldValue`

### TFieldError

`TFieldError`

### TForm

`TForm`

### TFieldComponents

`TFieldComponents` *extends* `Record`\<`string`, `Component`\<`any`\>\>
