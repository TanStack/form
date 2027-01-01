---
id: InferredFieldApi
title: InferredFieldApi
---

```ts
type InferredFieldApi<TFieldValue, TFieldError, TForm, TFieldComponents> = FieldApi<TFieldValue, TFieldError, TForm> & FieldComponentsMatchingType<TFieldComponents, TFieldValue>;
```

Defined in: [packages/svelte-form/src/SvelteForm/Components.public.ts:79](https://github.com/TanStack/form/blob/main/packages/svelte-form/src/SvelteForm/Components.public.ts#L79)

## Type Parameters

### TFieldValue

`TFieldValue`

### TFieldError

`TFieldError`

### TForm

`TForm`

### TFieldComponents

`TFieldComponents` *extends* [`SvelteComponentTree`](SvelteComponentTree.md)
