---
id: ServerSubmitReturn
title: ServerSubmitReturn
---

```ts
type ServerSubmitReturn<TValues, TOutput> = 
  | void
  | ValidationOutput<TOutput>
  | OnSubmitError<FormValidationFailure<TValues>>
| CreatedSubmitErrorMap<TValues>;
```

Defined in: [FormApi/formServerState.public.ts:114](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/formServerState.public.ts#L114)

The allowed return values of a server `onSubmit` callback after awaiting it.
Only `createOutput` supplies data on success.

## Type Parameters

### TValues

`TValues`

### TOutput

`TOutput`
