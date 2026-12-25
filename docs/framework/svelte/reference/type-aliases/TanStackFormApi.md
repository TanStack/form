---
id: TanStackFormApi
title: TanStackFormApi
---

```ts
type TanStackFormApi<TForm, TComponents> = unknown extends TComponents["formComponents"] ? ExtendedFormApi<TForm, TComponents["fieldComponents"]> : ExtendedFormApi<TForm, TComponents["fieldComponents"]> & TComponents["formComponents"];
```

Defined in: [packages/svelte-form/src/SvelteForm/formApiTypes.public.ts:13](https://github.com/TanStack/form/blob/main/packages/svelte-form/src/SvelteForm/formApiTypes.public.ts#L13)

## Type Parameters

### TForm

`TForm`

### TComponents

`TComponents` *extends* [`AnySvelteFormComponentMap`](AnySvelteFormComponentMap.md) = [`DefaultSvelteFormComponentMap`](DefaultSvelteFormComponentMap.md)
