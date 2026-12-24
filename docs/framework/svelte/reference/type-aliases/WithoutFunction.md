---
id: WithoutFunction
title: WithoutFunction
---

```ts
type WithoutFunction<T> = { [K in keyof T as T[K] extends Function ? never : K]: T[K] };
```

Defined in: [packages/svelte-form/src/SvelteForm/Components.public.ts:41](https://github.com/TanStack/form/blob/main/packages/svelte-form/src/SvelteForm/Components.public.ts#L41)

## Type Parameters

### T

`T`
