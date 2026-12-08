---
id: ListenerPredicateContext
title: ListenerPredicateContext
---

Defined in: [pipeline/listeners/listeners.public.ts:28](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/listeners/listeners.public.ts#L28)

Context used to conditionally enable or debounce a listener.

## Type Parameters

### TFormData

`TFormData`

Library-managed. Do not specify explicitly.

### TValue

`TValue`

Library-managed. Do not specify explicitly.

## Properties

### formApi

```ts
formApi: FormApi<TFormData, any>;
```

Defined in: [pipeline/listeners/listeners.public.ts:30](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/listeners/listeners.public.ts#L30)

The form associated with the listener event.

***

### triggerFieldApi?

```ts
optional triggerFieldApi?: UnknownFieldApi<TFormData>;
```

Defined in: [pipeline/listeners/listeners.public.ts:38](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/listeners/listeners.public.ts#L38)

The field associated with the listener event, when available.

For a field listener, this is the field that owns the listener even when
the event came from one of its `watchFields`. It is `undefined` for
form-level `'mount'`, `'reset'`, and `'submit'` events.

***

### value

```ts
value: TValue;
```

Defined in: [pipeline/listeners/listeners.public.ts:40](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/listeners/listeners.public.ts#L40)

The value in the listener's scope when the event occurred.
