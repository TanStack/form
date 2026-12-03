---
id: DefaultOptionConfig
title: DefaultOptionConfig
---

Defined in: [defaultOptions.public.ts:34](https://github.com/TanStack/form/blob/main/packages/form-core/src/defaultOptions.public.ts#L34)

Pairs a default function or array with an explicit rule for combining it
with the corresponding local value.

An omitted local option uses `value`. Explicit local `undefined` clears the
default with `'replaceDefault'` and keeps it with the other behaviors.

## Type Param

**T**

Library-managed. Do not specify explicitly.

## Type Parameters

### TValue

`TValue`

## Properties

### behaviour

```ts
behaviour: DefaultOptionBehavior;
```

Defined in: [defaultOptions.public.ts:53](https://github.com/TanStack/form/blob/main/packages/form-core/src/defaultOptions.public.ts#L53)

Selects replacement or the order in which default and local options combine.

- `'replaceDefault'`: Uses only the present local option, including `undefined`.
- `'defaultFirst'`: Places default array items first or awaits the default
  function before calling the local function.
- `'localFirst'`: Places local array items first or awaits the local
  function before calling the default function.
- Omitting the local option keeps the default.
- With `'defaultFirst'` or `'localFirst'`, local `undefined` keeps the default.

***

### value

```ts
value: TValue;
```

Defined in: [defaultOptions.public.ts:41](https://github.com/TanStack/form/blob/main/packages/form-core/src/defaultOptions.public.ts#L41)

The default function or array used when the local option is omitted.

When the local option is present, `behaviour` controls replacement or
composition, including how explicit local `undefined` is handled.
