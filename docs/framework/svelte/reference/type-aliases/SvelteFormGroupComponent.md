---
id: SvelteFormGroupComponent
title: SvelteFormGroupComponent
---

```ts
type SvelteFormGroupComponent<TForm, TFieldComponents> = <TGroupName, TGroupValue, TGroupValidators, TSubmitReturn>(options) => SvelteComponent & Component<any> & WithoutFunction<Component>;
```

Defined in: [packages/svelte-form/src/SvelteForm/Components.public.ts:399](https://github.com/TanStack/form/blob/main/packages/svelte-form/src/SvelteForm/Components.public.ts#L399)

## Type Parameters

### TForm

`TForm`

### TFieldComponents

`TFieldComponents` *extends* [`SvelteComponentTree`](SvelteComponentTree.md)
