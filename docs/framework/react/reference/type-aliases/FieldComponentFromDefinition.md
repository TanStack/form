---
id: FieldComponentFromDefinition
title: FieldComponentFromDefinition
---

```ts
type FieldComponentFromDefinition<TBinding, TKey> = GenericFieldComponentRegistration<TBinding extends FieldComponentSpecialization<unknown, infer TComponent> ? TComponent : never, TBinding, TKey>;
```

Defined in: [packages/react-form/src/AppForm/helpers/fieldComponent.public.ts:177](https://github.com/TanStack/form/blob/main/packages/react-form/src/AppForm/helpers/fieldComponent.public.ts#L177)

The component created by a generic field definition. Inferring the input
from the definition lets emitted declarations reference the definition
without naming the input component's private props.

## Type Parameters

### TBinding

`TBinding` *extends* [`FieldComponentSpecialization`](../classes/FieldComponentSpecialization.md)\<`unknown`\>

### TKey

`TKey` *extends* `PropertyKey`
