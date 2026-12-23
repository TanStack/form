---
id: ServerSubmitResult
title: ServerSubmitResult
---

```ts
type ServerSubmitResult<TOutput, TError, TValues> = 
  | ServerSubmitSuccess<TOutput, TValues>
| ServerSubmitFailure<TError, TValues>;
```

Defined in: [FormApi/formServerState.public.ts:168](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/formServerState.public.ts#L168)

The result of a server submission. Check `success` before reading `data`.

## Type Parameters

### TOutput

`TOutput`

### TError

`TError`

### TValues

`TValues`
