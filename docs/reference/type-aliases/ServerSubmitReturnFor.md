---
id: ServerSubmitReturnFor
title: ServerSubmitReturnFor
---

```ts
type ServerSubmitReturnFor<TOptions> = ServerSubmitReturn<TOptions["defaultValues"], unknown>;
```

Defined in: [FormApi/formServerState.public.ts:277](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/formServerState.public.ts#L277)

Use this type to constrain the result of a server integration's `onSubmit`
callback. Use the same `TOptions` as in [ServerSubmitHandler](ServerSubmitHandler.md).

## Type Parameters

### TOptions

`TOptions` *extends* [`AnyFormOptions`](../interfaces/AnyFormOptions.md)
