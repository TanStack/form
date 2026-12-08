---
id: Awaitable
title: Awaitable
---

```ts
type Awaitable<TReturn> = TReturn | Promise<TReturn>;
```

Defined in: [types.public.ts:37](https://github.com/TanStack/form/blob/main/packages/form-core/src/types.public.ts#L37)

A value that may or may not be a promise. Compatible with `await`.

## Type Parameters

### TReturn

`TReturn`
