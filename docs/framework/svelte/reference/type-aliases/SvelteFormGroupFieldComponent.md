---
id: SvelteFormGroupFieldComponent
title: SvelteFormGroupFieldComponent
---

```ts
type SvelteFormGroupFieldComponent<TGroupValue, TInheritedFieldError, TForm, TFieldComponents> = <TFieldName, TFieldValidators>(options) => SvelteComponent & Component<any> & WithoutFunction<Component>;
```

Defined in: [packages/svelte-form/src/SvelteForm/Components.public.ts:237](https://github.com/TanStack/form/blob/main/packages/svelte-form/src/SvelteForm/Components.public.ts#L237)

## Type Parameters

### TGroupValue

`TGroupValue`

### TInheritedFieldError

`TInheritedFieldError`

### TForm

`TForm`

### TFieldComponents

`TFieldComponents` *extends* [`SvelteComponentTree`](SvelteComponentTree.md)
