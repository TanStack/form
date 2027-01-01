---
id: InferredFormApi
title: InferredFormApi
---

```ts
type InferredFormApi<TForm, TComponents> = unknown extends TComponents["formComponents"] ? ExtendedFormApi<TForm, TComponents["fieldComponents"]> : ExtendedFormApi<TForm, TComponents["fieldComponents"]> & TComponents["formComponents"];
```

Defined in: [packages/react-form/src/ReactForm/formApiTypes.public.ts:10](https://github.com/TanStack/form/blob/main/packages/react-form/src/ReactForm/formApiTypes.public.ts#L10)

## Type Parameters

### TForm

`TForm`

### TComponents

`TComponents` *extends* [`AnyReactFormComponentMap`](AnyReactFormComponentMap.md)
