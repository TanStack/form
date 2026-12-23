---
id: WithoutFunction
title: WithoutFunction
---

```ts
type WithoutFunction<T> = { [K in keyof T as T[K] extends Function ? never : K]: T[K] };
```

Defined in: [packages/svelte-form/src/Components.public.ts:37](https://github.com/TanStack/form/blob/main/packages/svelte-form/src/Components.public.ts#L37)

## Type Parameters

### T

`T`
