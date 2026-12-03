---
id: ComposableDefault
title: ComposableDefault
---

```ts
type ComposableDefault<TValue> = 
  | TValue
| DefaultOptionConfig<TValue>;
```

Defined in: [defaultOptions.public.ts:68](https://github.com/TanStack/form/blob/main/packages/form-core/src/defaultOptions.public.ts#L68)

Accepts a default function or array directly, or wrapped with a rule for
combining it with the local value.

- A bare value uses `'replaceDefault'` behavior.
- A [DefaultOptionConfig](../interfaces/DefaultOptionConfig.md) wrapper requires an explicit `behaviour`.
- Omitting the local option keeps the default.
- Explicit local `undefined` clears the default with `'replaceDefault'` and
  keeps it with the other behaviors.

## Type Parameters

### TValue

`TValue`

## Type Param

**T**

Library-managed. Do not specify explicitly.
