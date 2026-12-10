---
id: TanStackFormApi
title: TanStackFormApi
---

```ts
type TanStackFormApi<TForm, TComponents> = unknown extends TComponents["formComponents"] ? ExtendedFormApi<TForm, TComponents["fieldComponents"]> : ExtendedFormApi<TForm, TComponents["fieldComponents"]> & TComponents["formComponents"];
```

Defined in: [packages/solid-form/src/formApiTypes.public.ts:13](https://github.com/TanStack/form/blob/main/packages/solid-form/src/formApiTypes.public.ts#L13)

## Type Parameters

### TForm

`TForm`

### TComponents

`TComponents` *extends* [`AnySolidFormComponentMap`](AnySolidFormComponentMap.md) = [`DefaultSolidFormComponentMap`](DefaultSolidFormComponentMap.md)
