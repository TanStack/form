---
id: TanStackFieldApi
title: TanStackFieldApi
---

```ts
type TanStackFieldApi<TFieldValue, TFieldError, TForm, TFieldComponents> = FieldApi<TFieldValue, TFieldError, TForm> & FieldComponentsMatchingType<TFieldComponents, TFieldValue>;
```

Defined in: [packages/svelte-form/src/SvelteForm/Components.public.ts:81](https://github.com/TanStack/form/blob/main/packages/svelte-form/src/SvelteForm/Components.public.ts#L81)

## Type Parameters

### TFieldValue

`TFieldValue`

### TFieldError

`TFieldError`

### TForm

`TForm`

### TFieldComponents

`TFieldComponents` *extends* [`SvelteComponentTree`](SvelteComponentTree.md)
