---
id: CompatibleFormComponents
title: CompatibleFormComponents
---

```ts
type CompatibleFormComponents<TComponents, TFormComponents, TFieldComponents> = { [K in keyof TComponents as K extends symbol ? never : K]: CompatibleFormComponent<TComponents[K], TFormComponents, TFieldComponents> };
```

Defined in: [packages/react-form/src/AppForm/helpers/formComponent.public.ts:89](https://github.com/TanStack/form/blob/main/packages/react-form/src/AppForm/helpers/formComponent.public.ts#L89)

## Type Parameters

### TComponents

`TComponents`

### TFormComponents

`TFormComponents` *extends* [`ReactComponentTree`](ReactComponentTree.md)

### TFieldComponents

`TFieldComponents` *extends* [`ReactComponentTree`](ReactComponentTree.md)
