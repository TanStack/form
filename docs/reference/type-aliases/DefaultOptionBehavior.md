---
id: DefaultOptionBehavior
title: DefaultOptionBehavior
---

```ts
type DefaultOptionBehavior = "replaceDefault" | "defaultFirst" | "localFirst";
```

Defined in: [defaultOptions.public.ts:22](https://github.com/TanStack/form/blob/main/packages/form-core/src/defaultOptions.public.ts#L22)

Controls how a default function or array combines with the corresponding
local value.

- `'replaceDefault'`: Uses the local option when present, including `undefined`.
- `'defaultFirst'`: Places default array items first or calls the default
  function first.
- `'localFirst'`: Places local array items first or calls the local function
  first.
- Omitting the local option keeps the default.
- With `'defaultFirst'` or `'localFirst'`, local `undefined` keeps the default.
