---
id: GenericFieldComponentBase
title: GenericFieldComponentBase
---

```ts
type GenericFieldComponentBase<TComponent, TKey> = () => FieldComponentSpecialization<FieldValueFromProp<PropsOf<TComponent>[TKey]>, TComponent> & object;
```

Defined in: [packages/react-form/src/AppForm/helpers/fieldComponent.public.ts:215](https://github.com/TanStack/form/blob/main/packages/react-form/src/AppForm/helpers/fieldComponent.public.ts#L215)

The base class returned by `fieldComponent.generic()`.

Declare `component` in a subclass, then call `createComponent()` on
that subclass to prepare the component for registration.

## Type Declaration

### createComponent()

```ts
createComponent<TBinding>(this): FieldComponentFromDefinition<TBinding, TKey>;
```

Creates the component to register in `createFormHook`'s `fieldComponents`.

#### Type Parameters

##### TBinding

`TBinding` *extends* [`FieldComponentSpecialization`](../classes/FieldComponentSpecialization.md)\<`unknown`, `AnyFieldComponent`\>

Library-managed. Do not specify explicitly.

#### Parameters

##### this

() => `TBinding` & `CheckFieldSpecialization`\<`TComponent`, `TKey`, `TBinding`, `TBinding` & `object`\[`"component"`\]\>

#### Returns

[`FieldComponentFromDefinition`](FieldComponentFromDefinition.md)\<`TBinding`, `TKey`\>

## Type Parameters

### TComponent

`TComponent` *extends* `AnyFieldComponent`

Library-managed. Do not specify explicitly.

### TKey

`TKey` *extends* keyof `PropsOf`\<`TComponent`\>

Library-managed. Do not specify explicitly.
