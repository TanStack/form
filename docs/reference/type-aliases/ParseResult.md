---
id: ParseResult
title: ParseResult
---

```ts
type ParseResult<TOutput, TErrors> = 
  | ParseResultSuccess<TOutput>
| ParseResultFailure<TErrors>;
```

Defined in: [validation/results/standardSchema.public.ts:118](https://github.com/TanStack/form/blob/main/packages/form-core/src/validation/results/standardSchema.public.ts#L118)

## Type Parameters

### TOutput

`TOutput`

### TErrors

`TErrors`
