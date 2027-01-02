---
id: BoundFormComponents
title: BoundFormComponents
---

```ts
type BoundFormComponents<TComponents> = { [K in keyof TComponents as K extends symbol ? never : K]: BoundFormComponent<TComponents[K]> };
```

Defined in: [packages/react-form/src/AppForm/helpers/formComponent.public.ts:56](https://github.com/TanStack/form/blob/main/packages/react-form/src/AppForm/helpers/formComponent.public.ts#L56)

## Type Parameters

### TComponents

`TComponents` *extends* [`ReactComponentTree`](ReactComponentTree.md)
