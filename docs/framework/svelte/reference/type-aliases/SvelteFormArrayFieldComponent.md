---
id: SvelteFormArrayFieldComponent
title: SvelteFormArrayFieldComponent
---

```ts
type SvelteFormArrayFieldComponent<TForm, TFieldComponents> = <TFieldName, TFieldValidators>(options) => SvelteComponent & Component<any> & WithoutFunction<Component>;
```

Defined in: [packages/svelte-form/src/Components.public.ts:231](https://github.com/TanStack/form/blob/main/packages/svelte-form/src/Components.public.ts#L231)

## Type Parameters

### TForm

`TForm`

### TFieldComponents

`TFieldComponents` *extends* [`SvelteComponentTree`](SvelteComponentTree.md)
