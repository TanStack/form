---
id: ParseWithSchema
title: ParseWithSchema
---

```ts
type ParseWithSchema<TValue, TErrors> = <TOutput>(schema, customValue?) => ParseResult<TOutput, TErrors>;
```

Defined in: [validation/results/standardSchema.public.ts:121](https://github.com/TanStack/form/blob/main/packages/form-core/src/validation/results/standardSchema.public.ts#L121)

## Type Parameters

### TValue

`TValue`

### TErrors

`TErrors`

## Type Parameters

### TOutput

`TOutput`

## Parameters

### schema

[`StandardSchemaV1`](StandardSchemaV1.md)\<`TValue`, `TOutput`\>

### customValue?

`TValue`

## Returns

[`ParseResult`](ParseResult.md)\<`TOutput`, `TErrors`\>
