---
id: ReactComponentTree
title: ReactComponentTree
---

```ts
type ReactComponentTree = object;
```

Defined in: [packages/react-form/src/AppForm/componentMap.public.ts:25](https://github.com/TanStack/form/blob/main/packages/react-form/src/AppForm/componentMap.public.ts#L25)

A recursively nested collection of field or form components registered with
`createFormHook`.

Component trees are inferred from `fieldComponents` and `formComponents` in normal usage.
This type is primarily useful when building wrappers around
`createFormHook` or declaring reusable component registries.

## Index Signature

```ts
[name: string]: 
  | FunctionComponent<any>
| ComponentNamespace<ReactComponentTree>
```

## Example

```tsx
const { formHook } = getFormHookHelpers()
const fields = {
  inputs: formHook.namespace({ TextField }),
} satisfies ReactComponentTree
```
