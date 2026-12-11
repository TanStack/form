---
id: ExtractSubfieldError
title: ExtractSubfieldError
---

```ts
type ExtractSubfieldError<TError> = unknown extends TError["subfieldError"] ? never : TError["subfieldError"];
```

Defined in: [validation/state.public.ts:221](https://github.com/TanStack/form/blob/main/packages/form-core/src/validation/state.public.ts#L221)

## Type Parameters

### TError

`TError` *extends* [`ScopedErrorTypes`](../interfaces/ScopedErrorTypes.md)
