---
id: SchemaParsingContext
title: SchemaParsingContext
---

Defined in: [validation/results/standardSchema.public.ts:131](https://github.com/TanStack/form/blob/main/packages/form-core/src/validation/results/standardSchema.public.ts#L131)

## Extended by

- [`BaseSubmitContext`](BaseSubmitContext.md)

## Type Parameters

### TValue

`TValue`

### TErrors

`TErrors`

## Properties

### parseWithSchema

```ts
parseWithSchema: ParseWithSchema<TValue, TErrors>;
```

Defined in: [validation/results/standardSchema.public.ts:138](https://github.com/TanStack/form/blob/main/packages/form-core/src/validation/results/standardSchema.public.ts#L138)

Parses the context value or a supplied replacement without changing form
values. Return the failure's `errors` to report them. Successful output
stays local unless a validator returns it with `createOutput`.
Throws for promise-like schema results; use `parseWithSchemaAsync` instead.

***

### parseWithSchemaAsync

```ts
parseWithSchemaAsync: ParseWithSchemaAsync<TValue, TErrors>;
```

Defined in: [validation/results/standardSchema.public.ts:140](https://github.com/TanStack/form/blob/main/packages/form-core/src/validation/results/standardSchema.public.ts#L140)

Parses with synchronous or asynchronous schemas and always returns a promise.
