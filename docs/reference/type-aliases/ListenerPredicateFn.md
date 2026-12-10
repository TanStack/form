---
id: ListenerPredicateFn
title: ListenerPredicateFn
---

```ts
type ListenerPredicateFn<TFormData, TValue, TSubmitMeta> = (context) => boolean;
```

Defined in: [pipeline/listeners/listeners.public.ts:66](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/listeners/listeners.public.ts#L66)

Decides whether a listener is enabled for a matching event.

The predicate is only called after its configured trigger matches the
current event.

## Type Parameters

### TFormData

`TFormData`

Library-managed. Do not specify explicitly.

### TValue

`TValue`

Library-managed. Do not specify explicitly.

### TSubmitMeta

`TSubmitMeta` = `undefined`

## Parameters

### context

[`ListenerPredicateContext`](../interfaces/ListenerPredicateContext.md)\<`TFormData`, `TValue`, `TSubmitMeta`\>

## Returns

`boolean`

## Example

```ts
when: ({ formApi }) => formApi.state.isDirty,
```
