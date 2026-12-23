---
id: SvelteFormFieldComponent
title: SvelteFormFieldComponent
---

```ts
type SvelteFormFieldComponent<TForm, TFieldComponents> = <TFieldName, TFieldValidators>(options) => SvelteComponent & Component<any> & WithoutFunction<Component>;
```

Defined in: [packages/svelte-form/src/Components.public.ts:202](https://github.com/TanStack/form/blob/main/packages/svelte-form/src/Components.public.ts#L202)

## Type Parameters

### TForm

`TForm`

### TFieldComponents

`TFieldComponents` *extends* [`SvelteComponentTree`](SvelteComponentTree.md)
