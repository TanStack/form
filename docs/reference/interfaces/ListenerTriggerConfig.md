---
id: ListenerTriggerConfig
title: ListenerTriggerConfig
---

Defined in: [pipeline/listeners/listeners.public.ts:81](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/listeners/listeners.public.ts#L81)

Configures a listener trigger with an optional condition.

## Type Parameters

### TTriggers

`TTriggers` *extends* [`FieldListenerTriggers`](../type-aliases/FieldListenerTriggers.md)

Library-managed. Do not specify explicitly.

### TFormData

`TFormData`

Library-managed. Do not specify explicitly.

### TValue

`TValue`

Library-managed. Do not specify explicitly.

### TSubmitMeta

`TSubmitMeta` = `undefined`

## Properties

### trigger

```ts
trigger: TTriggers;
```

Defined in: [pipeline/listeners/listeners.public.ts:88](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/listeners/listeners.public.ts#L88)

The event to match before evaluating `when`.

***

### when?

```ts
optional when?: 
  | boolean
| ListenerPredicateFn<TFormData, TValue, TSubmitMeta>;
```

Defined in: [pipeline/listeners/listeners.public.ts:101](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/listeners/listeners.public.ts#L101)

Whether the listener is enabled when `trigger` occurs.

A function receives the current listener context.

#### Example

```ts
when: ({ formApi }) => formApi.state.isDirty,
```

#### Default

```ts
true
```
