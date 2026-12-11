---
id: ParseWithSchemaAsync
title: ParseWithSchemaAsync
---

```ts
type ParseWithSchemaAsync<TValue, TErrors> = <TOutput>(schema, customValue?) => Promise<ParseResult<TOutput, TErrors>>;
```

Defined in: [validation/results/standardSchema.public.ts:126](https://github.com/TanStack/form/blob/main/packages/form-core/src/validation/results/standardSchema.public.ts#L126)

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

`Promise`\<[`ParseResult`](ParseResult.md)\<`TOutput`, `TErrors`\>\>
