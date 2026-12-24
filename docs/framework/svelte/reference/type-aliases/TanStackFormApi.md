---
id: TanStackFormApi
title: TanStackFormApi
---

```ts
type TanStackFormApi<TForm, TComponents> = unknown extends TComponents["formComponents"] ? ExtendedFormApi<TForm, TComponents["fieldComponents"]> : ExtendedFormApi<TForm, TComponents["fieldComponents"]> & TComponents["formComponents"];
```

Defined in: [packages/svelte-form/src/SvelteForm/formApiTypes.public.ts:29](https://github.com/TanStack/form/blob/main/packages/svelte-form/src/SvelteForm/formApiTypes.public.ts#L29)

## Type Parameters

### TForm

`TForm`

### TComponents

`TComponents` *extends* [`AnySvelteFormComponentMap`](AnySvelteFormComponentMap.md) = [`DefaultSvelteFormComponentMap`](DefaultSvelteFormComponentMap.md)
