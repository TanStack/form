---
id: TanStackFormApi
title: TanStackFormApi
---

```ts
type TanStackFormApi<TForm, TComponents> = unknown extends TComponents["formComponents"] ? ExtendedFormApi<TForm, TComponents["fieldComponents"]> : ExtendedFormApi<TForm, TComponents["fieldComponents"]> & TComponents["formComponents"];
```

Defined in: [packages/preact-form/src/PreactForm/formApiTypes.public.ts:10](https://github.com/TanStack/form/blob/main/packages/preact-form/src/PreactForm/formApiTypes.public.ts#L10)

## Type Parameters

### TForm

`TForm`

### TComponents

`TComponents` *extends* [`AnyPreactFormComponentMap`](AnyPreactFormComponentMap.md)
