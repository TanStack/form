---
id: ListenerTriggerOption
title: ListenerTriggerOption
---

```ts
type ListenerTriggerOption<TTriggers, TFormData, TValue, TSubmitMeta> = 
  | TTriggers
| ListenerTriggerConfig<TTriggers, TFormData, TValue, TSubmitMeta>;
```

Defined in: [pipeline/listeners/listeners.public.ts:126](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/listeners/listeners.public.ts#L126)

A listener event, optionally paired with a condition that enables it.

A string enables the trigger unconditionally. Use the object form to add a
boolean or predicate condition. Omitting `when` from the object form also
enables the trigger unconditionally.

## Type Parameters

### TTriggers

`TTriggers` *extends* [`FieldListenerTriggers`](FieldListenerTriggers.md)

Library-managed. Do not specify explicitly.

### TFormData

`TFormData`

Library-managed. Do not specify explicitly.

### TValue

`TValue`

Library-managed. Do not specify explicitly.

### TSubmitMeta

`TSubmitMeta` = `undefined`

## Example

```ts
triggers: [
  'blur',
  {
    trigger: 'change',
    when: ({ formApi }) => formApi.state.isDirty,
  },
],
```
