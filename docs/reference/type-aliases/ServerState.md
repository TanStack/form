---
id: ServerState
title: ServerState
---

```ts
type ServerState<TValues, TOutput, TError> = ServerSubmitResult<TOutput, TError, TValues> & ServerStateValues<TValues, ServerState<TValues, TOutput, TError>>;
```

Defined in: [FormApi/formServerState.public.ts:194](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/formServerState.public.ts#L194)

A server submission result you can pass to the form's `serverState` option.
Only the initial result restores `values` after a native submission.
A later result can still reset the form.

## Type Parameters

### TValues

`TValues`

### TOutput

`TOutput`

### TError

`TError`
