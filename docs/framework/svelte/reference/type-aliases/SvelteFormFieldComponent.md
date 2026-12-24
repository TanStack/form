---
id: SvelteFormFieldComponent
title: SvelteFormFieldComponent
---

```ts
type SvelteFormFieldComponent<TForm, TFieldComponents> = <TFieldName, TFieldValidators>(options) => SvelteComponent & Component<any> & WithoutFunction<Component>;
```

Defined in: [packages/svelte-form/src/SvelteForm/Components.public.ts:206](https://github.com/TanStack/form/blob/main/packages/svelte-form/src/SvelteForm/Components.public.ts#L206)

## Type Parameters

### TForm

`TForm`

### TFieldComponents

`TFieldComponents` *extends* [`SvelteComponentTree`](SvelteComponentTree.md)
