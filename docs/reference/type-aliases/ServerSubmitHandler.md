---
id: ServerSubmitHandler
title: ServerSubmitHandler
---

```ts
type ServerSubmitHandler<TOptions, TResult, TArgs> = ServerSubmitConfig<TOptions["defaultValues"], TOptions extends object ? TValidators : [], TArgs, TResult>["onSubmit"];
```

Defined in: [FormApi/formServerState.public.ts:288](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/formServerState.public.ts#L288)

A type helper for the `onSubmit` callback in a custom server integration.

## Type Parameters

### TOptions

`TOptions` *extends* [`AnyFormOptions`](../interfaces/AnyFormOptions.md)

The options inferred by `formOptions`.

### TResult

`TResult` *extends* [`ServerSubmitReturnFor`](ServerSubmitReturnFor.md)\<`TOptions`\>

Infer this from the callback to preserve the types of
success data and validation errors.

### TArgs

`TArgs` *extends* `unknown`[] = \[\]

The arguments the integration passes after the context.
