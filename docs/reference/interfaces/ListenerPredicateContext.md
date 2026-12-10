---
id: ListenerPredicateContext
title: ListenerPredicateContext
---

Defined in: [pipeline/listeners/listeners.public.ts:32](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/listeners/listeners.public.ts#L32)

Context used to conditionally enable or debounce a listener.

## Type Parameters

### TFormData

`TFormData`

Library-managed. Do not specify explicitly.

### TValue

`TValue`

Library-managed. Do not specify explicitly.

### TSubmitMeta

`TSubmitMeta` = `undefined`

## Properties

### formApi

```ts
formApi: FormApi<TFormData, any, TSubmitMeta>;
```

Defined in: [pipeline/listeners/listeners.public.ts:38](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/listeners/listeners.public.ts#L38)

The form associated with the listener event.

***

### meta?

```ts
optional meta?: TSubmitMeta;
```

Defined in: [pipeline/listeners/listeners.public.ts:49](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/listeners/listeners.public.ts#L49)

***

### triggerFieldApi?

```ts
optional triggerFieldApi?: UnknownFieldApi<TFormData, any, TSubmitMeta>;
```

Defined in: [pipeline/listeners/listeners.public.ts:46](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/listeners/listeners.public.ts#L46)

The field associated with the listener event, when available.

For a field listener, this is the field that owns the listener even when
the event came from one of its `watchFields`. It is `undefined` for
form-level `'mount'`, `'reset'`, and `'submit'` events.

***

### value

```ts
value: TValue;
```

Defined in: [pipeline/listeners/listeners.public.ts:48](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/listeners/listeners.public.ts#L48)

The value in the listener's scope when the event occurred.
